// Khusus Android (Capacitor): pengganti preload.js + kontrol sentuh. Di Windows/Electron tidak melakukan apa-apa.
(()=>{if(!window.Capacitor&&!/[?&]touch/.test(location.search))return;
  // model dibaca sinkron, sama seperti readModel di preload.js
  window.readModel=name=>{try{const x=new XMLHttpRequest();x.open('GET','models/'+name+'.glb',false);x.overrideMimeType('text/plain; charset=x-user-defined');x.send();
    const s=x.responseText;if(x.status!==200||!s.startsWith('glTF'))return null;
    const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;return b.buffer}catch{return null}};
  window.store={load:()=>localStorage.getItem('save'),save:s=>localStorage.setItem('save',s)};
  const app=window.Capacitor?.Plugins?.App;
  window.close=()=>app?.exitApp();

  document.head.insertAdjacentHTML('beforeend',`<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><style>
  body{touch-action:none;user-select:none;-webkit-user-select:none}#hud{zoom:.65}#warn{font-size:13px}
  #touch{position:fixed;inset:0;pointer-events:none;display:none}
  #touch b{position:absolute;pointer-events:auto;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:1px solid #99c;background:#1410304d;font-size:12px}
  #stick,#knob{position:fixed;border-radius:50%;pointer-events:none;display:none;transform:translate(-50%,-50%)}
  #stick{width:110px;height:110px;border:2px solid #99c8}#knob{width:46px;height:46px;background:#99c8}</style>`);
  const layer=document.body.appendChild(Object.assign(document.createElement('div'),{id:'touch'}));
  const stick=document.body.appendChild(Object.assign(document.createElement('div'),{id:'stick'}));
  const knob=document.body.appendChild(Object.assign(document.createElement('div'),{id:'knob'}));
  // tombol meniru keyboard lewat keybind pemain
  const ev=code=>({code,preventDefault(){}}),down=a=>onkeydown(ev(a==='Escape'?a:key(a))),up=a=>onkeyup(ev(key(a)));
  for(const [t,a,pos] of [['RUDAL','Space','right:16px;bottom:16px'],['BOOST','ShiftLeft','right:80px;bottom:16px'],
    ['◀','KeyF','right:80px;bottom:80px'],['▶','KeyR','right:16px;bottom:80px'],
    ['ITEM','KeyE','right:144px;bottom:16px'],['BH/GRB','KeyQ','right:208px;bottom:16px'],
    ['UP DMG','KeyZ','left:50%;bottom:8px;margin-left:-58px'],['UP SPD','KeyX','left:50%;bottom:8px;margin-left:6px'],['II','Escape','left:10px;top:10px']]){
    const b=layer.appendChild(document.createElement('b'));b.textContent=t;b.style.cssText=pos;b.dataset.a=a}
  let move=null,aim=null;const held={};
  const arah=(x,y)=>{keys.KeyA=x<-.3;keys.KeyD=x>.3;keys.KeyW=y<-.3;keys.KeyS=y>.3};
  const bidik=t=>mouse.v.set(t.clientX/innerWidth*2-1,1-t.clientY/innerHeight*2);
  const geser=t=>{let x=(t.clientX-move.x)/45,y=(t.clientY-move.y)/45;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}
    knob.style.left=move.x+x*45+'px';knob.style.top=move.y+y*45+'px';arah(x,y)};
  const lepas=id=>{if(move?.id===id){move=null;arah(0,0);stick.style.display=knob.style.display='none'}
    if(aim===id){aim=null;mouse.down=false}
    if(held[id]){if(st==='play')up(held[id]);delete held[id]}};
  addEventListener('touchstart',e=>{if(st!=='play')return; // menu, toko, dan skip cutscene memakai klik biasa
    e.preventDefault();
    for(const t of e.changedTouches){const a=t.target.dataset?.a;
      if(a){held[t.identifier]=a;down(a)}
      else if(t.clientX<innerWidth*.4&&!move){move={id:t.identifier,x:t.clientX,y:t.clientY};
        for(const el of [stick,knob]){el.style.display='block';el.style.left=t.clientX+'px';el.style.top=t.clientY+'px'}}
      else if(aim===null){aim=t.identifier;mouse.down=true;bidik(t)}}},{passive:false});
  addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(move?.id===t.identifier)geser(t);else if(aim===t.identifier)bidik(t)}});
  for(const n of ['touchend','touchcancel'])addEventListener(n,e=>{for(const t of e.changedTouches)lepas(t.identifier)});
  setInterval(()=>{const main_=st==='play';layer.style.display=main_?'block':'none';
    if(!main_){if(move)lepas(move.id);if(aim!==null)lepas(aim);for(const id in held)delete held[id]}},100);
  // aplikasi ditinggal atau tombol Back = jeda
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&st==='play')pause()});
  app?.addListener('backButton',()=>{if(st==='menu')app.exitApp();else if(st!=='over')down('Escape')});
})();
