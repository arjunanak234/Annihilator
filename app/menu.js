// menu, keybind, simpan terenkripsi, continue
const simpan=window.store||{mem:{},load(){return this.mem.d||null},save(s){this.mem.d=s}};
const ACT={KeyW:'Maju',KeyS:'Mundur',KeyA:'Kiri',KeyD:'Kanan',ShiftLeft:'Booster',KeyJ:'Tembak',Space:'Rudal',KeyE:'Pakai item',KeyQ:'Ganti item (BH/GRB)',KeyZ:'Upgrade damage',KeyX:'Upgrade kecepatan',KeyP:'Jeda',KeyR:'Next weapon',KeyF:'Previous weapon',Digit1:'Senjata 1',Digit2:'Senjata 2',Digit3:'Senjata 3',Digit4:'Senjata 4',Digit5:'Senjata 5',Digit6:'Senjata 6'};
let data={bind:{},vol:1,scores:[],slots:[],bank:0};try{data={...data,...JSON.parse(simpan.load()||'{}')}}catch{}
if(data.save)data.slots.push({id:1,ts:1,mode:'campaign',...data.save});delete data.save;
let slot=0;
const persist=()=>simpan.save(JSON.stringify(data)),key=a=>data.bind[a]||a;
const tr=c=>Object.keys(ACT).find(a=>key(a)===c)||(ACT[c]?null:c);
best=data.scores[0]?.s||0;
let waiting=null,held={};
function menu(title,items){msg.innerHTML='';msg.style.display='grid';if(st!=='market')msg.className='';const h=document.createElement('div');h.textContent=title;msg.append(h);
  for(const [t,f,img] of items){const b=document.createElement('button');if(img){const i=new Image();i.src=img;i.width=110;i.style.verticalAlign='middle';b.append(i)}b.append(t);b.disabled=!f;b.onclick=f;msg.append(b)}}
const latest=()=>[...data.slots].sort((a,b)=>b.ts-a.ts);
function main(){shop.off();st='menu';waiting=null;const l=latest();menu('ANNIHILATOR',[...(l.length?[['Continue',()=>resume(l[0])]]:[]),['New Game',modes],['Load Game',loads],['Options',options],['Keybind',binds],['High Scores',scores],['Exit',()=>close()]])}
function modes(){menu(`NEW GAME\nPOINT Accumulated: ${data.bank}`,[['Campaign',levels],['Survival Endless',()=>start('survival')],['Kembali',main]])}
function levels(){menu('CAMPAIGN\nPilih level',[['Level 1 · Sabuk Asteroid',()=>start('campaign',1)],['Level 2 · Armada Fighter',()=>start('campaign',2)],['Kembali',modes]])}
function loads(){const img='player.png';menu('LOAD GAME'+(data.slots.length?'':'\nBelum ada'),[...latest().map(v=>[` ${v.mode==='survival'?'Survival':'Campaign Lv'+(v.level||1)} · POINT ${v.score} · Black hole ×${v.bag?.lens||0} · GRB ×${v.bag?.grb||0} · NMA ×${v.bag?.nma||0} · Armor Lv${v.bag?.armor||0}`,()=>resume(v),img]),['Kembali',main]])}
// toko: (+)/(-) mengisi keranjang, baru terbeli saat Konfirmasi
let tab='items',cart={};
const HARGA_SENJATA=[0,1000,5000,10000,15000,20000,25000];
function goods(){const L=[],add=(t,k,n,cur,max,price,buy)=>L.push({t,k,n,cur,max,price,buy});
  for(const [k,n,max,h] of [['lens','Pocket Black Hole',5,500],['grb','Gamma Ray Burst',5,800],['nma','Nano Machine Armor',1,1000]])add('items',k,n,bag[k],max,()=>h,q=>bag[k]+=q);
  add('items','rk','Missile (+5)',Math.ceil(rockets/5),6,()=>300,q=>rockets+=5*q);
  W.forEach((w,i)=>{if(!w.own)return add('items','w'+i,w.n,0,1,()=>HARGA_SENJATA[punya()+antre()],()=>w.own=true);
    if(MAXI[i]>1)add('upg','i'+i,w.n+' · Instances',w.base,MAXI[i],l=>1000*l,q=>{w.base+=q;w.p=Math.min(MAXI[i],Math.max(w.p+q,w.base))});
    if(i!==6)add('upg','d'+i,w.n+' · Damage',w.ud,10,l=>200*(l+1),q=>w.ud+=q);if(i!==6)add('upg','s'+i,w.n+' · Attack speed',w.ur,10,l=>200*(l+1),q=>w.ur+=q)});
  add('upg','armor','Armor · -10% damage',bag.armor,5,l=>1500*(l+1),q=>bag.armor+=q);return L}
// harga senjata mengikuti jumlah senjata yang sudah dimiliki (termasuk yang ada di keranjang)
const punya=()=>W.filter(w=>w.own).length,antre=()=>Object.keys(cart).filter(k=>k[0]==='w'&&cart[k]).length;
const costOf=(g,n)=>{let c=0;for(let j=0;j<n;j++)c+=g.price(g.cur+j);return c};
function market(){st='market';mouse.down=false;for(const k in keys)keys[k]=false;checkpoint();cart={};tab='items';drawShop()}
function drawShop(){const L=goods(),total=L.reduce((a,g)=>a+(g.k[0]==='w'?0:costOf(g,cart[g.k]||0)),0)+HARGA_SENJATA.slice(punya(),punya()+antre()).reduce((a,b)=>a+b,0),money=score+data.bank,y=msg.scrollTop;
  msg.innerHTML='';msg.style.display='grid';msg.className='toko';
  const el=(tag,text,to,f,off)=>{const e=document.createElement(tag);e.textContent=text;if(f){e.onclick=f;e.disabled=!!off}to.append(e);return e},box=el('div','',msg);box.id='shopbox';
  el('h2','Abandoned Space Market',box);el('div',`POINT ${score} · Accumulated ${data.bank}`,box);
  const tabs=el('div','',box);for(const [k,n] of [['items','Items'],['upg','Upgrades']])el('button',n,tabs,()=>{tab=k;drawShop()}).className=tab===k?'on':'';
  let grup='';
  for(const g of L.filter(g=>g.t===tab)){const [kepala,anak]=tab==='upg'?g.n.split(' · '):['',g.n];if(kepala!==grup)el('h3',grup=kepala,box);const q=cart[g.k]||0,row=el('div','',box),next=g.cur+q;row.className='row';const nama=el('span',anak,row);nama.className=kepala?'sub':'';const url=gambarItem(g.k);
    if(url){const i=new Image();i.src=url;i.width=i.height=56;i.style.cssText='vertical-align:middle;margin-right:6px;background:#8890b8;border-radius:8px';nama.prepend(i)}
    el('span','■'.repeat(Math.min(g.cur,g.max))+'▣'.repeat(q)+'□'.repeat(Math.max(0,g.max-next)),row);
    el('span',next<g.max?String(g.price(next)):'MAX',row);
    el('button','−',row,()=>{cart[g.k]=q-1;drawShop()},!q);el('button','+',row,()=>{cart[g.k]=q+1;drawShop()},next>=g.max||total+g.price(next)>money)}
  const foot=el('div','',box);
  el('button',`Konfirmasi (${total})`,foot,()=>{for(const g of L)if(cart[g.k])g.buy(cart[g.k]);const u=Math.min(score,total);score-=u;data.bank-=total-u;cart={};checkpoint();persist();drawShop()},!total);
  el('button','Berangkat',foot,()=>shop.leave());msg.scrollTop=y}
function options(){menu('OPTIONS',[[`Volume ${Math.round(data.vol*100)}%`,()=>{data.vol=data.vol>=1?0:data.vol+.25;persist();options()}],['Layar penuh (F11)',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()],['Kembali',main]])}
function binds(){menu('KEYBIND (klik, lalu tekan tombol; Esc batal)',[...Object.keys(ACT).map(a=>[`${ACT[a]}: ${waiting===a?'...':key(a)}`,()=>{waiting=a;binds()}]),['Reset',()=>{data.bind={};persist();binds()}],['Kembali',main]])}
function scores(){menu('HIGH SCORES\n'+(data.scores.map((x,i)=>`${i+1}. ${x.s}  (${x.d})`).join('\n')||'Belum ada'),[['Kembali',main]])}
// survival hanya tersimpan di space market
function checkpoint(){if(mode==='survival'?st!=='market':!['play','pause'].includes(st))return;const v={id:slot,ts:Date.now(),mode,level,score,lives,hp,power,rockets,time,bag:{...bag},nextShop,belt:belt&&{z:belt.z,hp:belt.hp,max:belt.max},W:W.map(w=>[w.ud,w.ur,w.p,w.base,w.own])};
  data.slots=[...data.slots.filter(x=>x.id!==slot),v];persist()}
const newGame=start;
start=(m=mode,lv=level)=>{mode=m;level=lv;slot=Date.now();bag={lens:0,grb:0,nma:0,armor:0};nextShop=0;newGame()};
function resume(v){mode=v.mode;level=v.level||1;newGame();slot=v.id;({score,lives,hp,power,rockets,time,belt}=v);bag={lens:0,grb:0,nma:0,armor:0,...v.bag};nextShop=v.nextShop||0;v.W.forEach(([ud,ur,p=v.power||1,base=1,own=i===0],i)=>Object.assign(W[i],{ud,ur,p,base,own}));
  queue=queue.filter(q=>q.t>time);if(belt)rocks.forEach(r=>r.visible=belt.hp>0);if(mode==='survival')shop.resume()}
end=t=>{st='over';const got=Math.floor(score/10);data.bank+=got;data.slots=data.slots.filter(x=>x.id!==slot);
  data.scores=[...data.scores,{s:score,d:new Date().toLocaleDateString('id-ID')}].sort((a,b)=>b.s-a.s).slice(0,10);best=data.scores[0].s;persist();
  menu(`${t}\nScore ${score} · Terbaik ${best}\nPOINT Accumulated +${got} (total ${data.bank})`,[['New Game',modes],['Menu',main]])};
// survival: musuh terus datang, market di awal dan tiap 5 menit
const step=update;
update=dt=>{if(mode==='survival'){if(queue.length<10){for(let i=0;i<30+time/10;i++)queue.push({k:Math.random()<.45?'fighter':'debris',t:time+Math.random()*30});queue.sort((a,b)=>a.t-b.t)}}
  step(dt)};
function pause(){st='pause';checkpoint();menu(mode==='survival'?'KELUAR?\nProgres sejak market terakhir hilang':'JEDA',[['Lanjut',unpause],[mode==='survival'?'Keluar ke menu':'Simpan & ke menu',main]])}
function unpause(){st='play';show('')}
const gameKey=onkeydown,gameUp=onkeyup;
onkeydown=e=>{e.preventDefault();if(waiting){if(e.code!=='Escape'&&!/^(F\d+|Enter)$/.test(e.code)){for(const a in ACT)if(a!==waiting&&key(a)===e.code)data.bind[a]=key(waiting);data.bind[waiting]=e.code;persist()}waiting=null;return binds()}
  const c=e.code==='Escape'?'Escape':tr(e.code);
  if(c==='KeyP'&&mode==='survival')return;
  if(c==='Escape'||c==='KeyP'){if(st==='shop')return;if(st==='play')pause();else if(st==='pause')unpause();else if(st!=='cine')main();return}
  if(st==='play'&&(c==='KeyR'||c==='KeyF'))nextGun(c==='KeyR'?1:-1);
  if(c==='KeyE'||c==='KeyQ'){if(st==='play')c==='KeyQ'?swapItem():item(eq());return}
  if(c&&(st==='play'||st==='cine'))gameKey({code:c})};
onkeyup=e=>{const c=tr(e.code);if(c)gameUp({code:c})};
onmousedown=e=>{if(st==='cine')cine.t=99;else if(st==='play'){if(e.button===2)missile();else mouse.down=true}};
onblur=()=>{for(const k in keys)keys[k]=false;mouse.down=false;if(st==='play')pause()};
const nextGun=d=>{do gun=(gun+d+W.length)%W.length;while(mode==='survival'&&!W[gun].own)};
addEventListener('wheel',e=>{if(st==='play')nextGun(e.deltaY>0?1:-1)});
// HUD kanan atas: [NMA][nyawa] / [item][rudal][senjata] / POINT
const svg=b=>`<svg viewBox="0 0 24 24" width="30" height="30">${b}</svg>`;
const ICON={nma:svg('<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#3cf" stroke="#fff"/>'),
  lens:svg('<circle cx="12" cy="12" r="6" fill="#000" stroke="#fff" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="11" ry="4" fill="none" stroke="#b6f" stroke-width="2"/>'),
  grb:svg('<path d="M12 1l2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5z" fill="#ffd"/>'),
  gun0:svg('<path d="M3 9h18v2H3zm0 4h18v2H3zM2 7h6v10H2z" fill="#fd5"/>'),
  gun1:svg('<circle cx="12" cy="12" r="6" fill="#4df"/><circle cx="12" cy="12" r="10" fill="none" stroke="#4df" stroke-width="2" stroke-dasharray="5 4"/>'),
  gun2:svg('<path d="M2 11h20v2H2z" fill="#f4f"/><circle cx="4" cy="12" r="3" fill="#fff"/>'),
  gun3:svg('<path d="M12 9a3 3 0 1 1 0 6 3 3 0 1 1 0-6M12 5a7 7 0 1 1 0 14 7 7 0 1 1 0-14M12 1a11 11 0 1 1 0 22 11 11 0 1 1 0-22" fill="none" stroke="#6f9" stroke-width="1.5"/>'),
  gun6:svg('<path d="M12 1v22M2.5 6.5l19 11M21.5 6.5l-19 11" stroke="#bef" stroke-width="2.5" fill="none"/>'),
  gun5:svg('<path d="M13 1L4 14h6l-2 9 12-14h-7z" fill="#8df" stroke="#fff"/>'),
  gun4:svg('<circle cx="12" cy="12" r="10" fill="#4b0082" stroke="#d9f" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#eef"/>'),
  rocket:svg('<path d="M12 2c4 4 4 9 3 14H9C8 11 8 6 12 2zM9 13l-4 7 4-2zm6 0l4 7-4-2z" fill="#5af"/>')};
const eq=()=>bag.eq||'lens',swapItem=()=>bag.eq=eq()==='lens'?'grb':'lens';
let shown='';
setInterval(()=>{let h='';
  if(['play','pause','cine'].includes(st)){const k=eq(),w=W[gun],price=n=>COST*(w[n]+1);
    h=`<div>${bag.nma?ICON.nma:''}${'<img src="player.png">'.repeat(lives)}</div>
    <div><span>${ICON[k]} ${mode==='survival'?'×'+bag[k]:ITEM[k]+' pt'}</span><span>${ICON.rocket} ×${rockets}</span><span>${ICON['gun'+gun]||''} ${w.n} Lv${w.p}${w.lock>0?' · OVERHEAT':''}</span></div>
    <div class="pt">POINT ${score}</div>${gun===4?`<div style="gap:4px">${Array.from({length:10},(_,i)=>`<i style="width:13px;height:13px;border-radius:50%;border:1px solid #c9f;background:${i<Math.ceil(had.left>0?had.n*had.left/had.dur:Math.floor(had.c))?'#4b0082':'transparent'}"></i>`).join('')}</div>`:''}
    <small>${mode==='survival'?'':`Upgrade dmg ${price('ud')}${gun?` · speed ${price('ur')}`:''}`}${bag.armor?` · Armor Lv${bag.armor}`:''}</small>`}
  if(h!==shown)hud.innerHTML=shown=h;
  const jam=mode==='survival'&&['play','pause'].includes(st)?`${String(Math.floor((bag.clock||0)/60)).padStart(2,'0')}:${String(Math.floor((bag.clock||0)%60)).padStart(2,'0')}  ·  musuh ×${(1.1**Math.floor((bag.clock||0)/60)).toFixed(2)}   `:'';
  const t=jam+(note&&time<note.until?note.t:st==='play'&&belt&&belt.hp>0?`SABUK ASTEROID ${Math.ceil(belt.hp/belt.max*100)}% - HANCURKAN!`:'');if(warn.textContent!==t)warn.textContent=t},100);
const warn=document.body.appendChild(Object.assign(document.createElement('div'),{id:'warn'}));
addEventListener('beforeunload',checkpoint);setInterval(()=>{if(st==='play')checkpoint()},5000);
main();
