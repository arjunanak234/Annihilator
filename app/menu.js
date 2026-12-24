// menu, keybind, simpan terenkripsi, continue
const store=window.store||{mem:{},load(){return this.mem.d||null},save(s){this.mem.d=s}};
const ACT={KeyW:'Maju',KeyS:'Mundur',KeyA:'Kiri',KeyD:'Kanan',ShiftLeft:'Booster',KeyJ:'Tembak',Space:'Rudal',KeyE:'Pocket black hole',KeyQ:'Gamma burst',KeyZ:'Upgrade damage',KeyX:'Upgrade kecepatan',KeyP:'Jeda',Digit1:'Senjata 1',Digit2:'Senjata 2',Digit3:'Senjata 3',Digit4:'Senjata 4'};
let data={bind:{},vol:1,scores:[],save:null};try{data={...data,...JSON.parse(store.load()||'{}')}}catch{}
const persist=()=>store.save(JSON.stringify(data)),key=a=>data.bind[a]||a;
const tr=c=>Object.keys(ACT).find(a=>key(a)===c)||(ACT[c]?null:c);
best=data.scores[0]?.s||0;
let waiting=null,held={};
function menu(title,items){msg.innerHTML='';msg.style.display='grid';const h=document.createElement('div');h.textContent=title;msg.append(h);
  for(const [t,f] of items){const b=document.createElement('button');b.textContent=t;b.disabled=!f;b.onclick=f;msg.append(b)}}
function main(){st='menu';waiting=null;menu('ANNIHILATOR',[['New Game',()=>start()],['Continue',data.save&&resume],['Options',options],['Keybind',binds],['High Scores',scores],['Exit',()=>close()]])}
function options(){menu('OPTIONS',[[`Volume ${Math.round(data.vol*100)}%`,()=>{data.vol=data.vol>=1?0:data.vol+.25;persist();options()}],['Layar penuh (F11)',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()],['Kembali',main]])}
function binds(){menu('KEYBIND (klik, lalu tekan tombol; Esc batal)',[...Object.keys(ACT).map(a=>[`${ACT[a]}: ${waiting===a?'...':key(a)}`,()=>{waiting=a;binds()}]),['Reset',()=>{data.bind={};persist();binds()}],['Kembali',main]])}
function scores(){menu('HIGH SCORES\n'+(data.scores.map((x,i)=>`${i+1}. ${x.s}  (${x.d})`).join('\n')||'Belum ada'),[['Kembali',main]])}
function checkpoint(){if(st!=='play'&&st!=='pause')return;data.save={score,lives,hp,power,rockets,time,belt:belt&&{z:belt.z,hp:belt.hp,max:belt.max},W:W.map(w=>[w.ud,w.ur])};persist()}
const newGame=start;
start=()=>{data.save=null;persist();newGame()};
function resume(){const v=data.save;newGame();({score,lives,hp,power,rockets,time,belt}=v);v.W.forEach(([ud,ur],i)=>Object.assign(W[i],{ud,ur}));
  queue=queue.filter(q=>q.t>time);if(belt)rocks.forEach(r=>r.visible=belt.hp>0)}
end=t=>{st='over';data.scores=[...data.scores,{s:score,d:new Date().toLocaleDateString('id-ID')}].sort((a,b)=>b.s-a.s).slice(0,10);best=data.scores[0].s;data.save=null;persist();
  menu(`${t}\nSkor ${score} · Terbaik ${best}`,[['New Game',()=>start()],['Menu',main]])};
function pause(){st='pause';checkpoint();menu('JEDA',[['Lanjut',unpause],['Simpan & ke menu',main]])}
function unpause(){st='play';show('')}
const gameKey=onkeydown,gameUp=onkeyup;
onkeydown=e=>{e.preventDefault();if(waiting){if(e.code!=='Escape'&&!/^(F\d+|Enter)$/.test(e.code)){for(const a in ACT)if(a!==waiting&&key(a)===e.code)data.bind[a]=key(waiting);data.bind[waiting]=e.code;persist()}waiting=null;return binds()}
  const c=e.code==='Escape'?'Escape':tr(e.code);
  if(c==='Escape'||c==='KeyP'){if(st==='play')pause();else if(st==='pause')unpause();else if(st!=='cine')main();return}
  if(c&&(st==='play'||st==='cine'))gameKey({code:c})};
onkeyup=e=>{const c=tr(e.code);if(c)gameUp({code:c})};
onmousedown=e=>{if(st==='cine')cine.t=99;else if(st==='play'){if(e.button===2)missile();else mouse.down=true}};
onblur=()=>{for(const k in keys)keys[k]=false;mouse.down=false;if(st==='play')pause()};
addEventListener('beforeunload',checkpoint);setInterval(()=>{if(st==='play')checkpoint()},5000);
main();
