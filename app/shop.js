// Abandoned Space Market: fast travel, masuk dock, belanja, platform berputar, keluar
const shop=(()=>{const K=57; // skala model: bukaan pintu kira-kira 3x lebar pesawat
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.5,2000),v=(x,y,z)=>new T.Vector3(x,y,z);
  sc.background=new T.Color(0x050411);sc.add(new T.HemisphereLight(0xbbccff,0x222233,.4));
  const sun=new T.DirectionalLight(0xffffff,.35);sun.position.set(1,2,-1);sc.add(sun);
  const lamp=new T.PointLight(0x99ccff,.6,40);lamp.position.set(6,128,-4);sc.add(lamp);
  const spot=new T.SpotLight(0xffffff,.5,60,1,.6);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0005;sc.add(spot,spot.target);
  const st_=[];for(let i=0;i<2100;i++)st_.push((Math.random()-.5)*1800);
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(st_,3));sc.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.5,sizeAttenuation:false})));
  const PAD=v(5.7,115.2,-5.7),DOOR=v(7.4,121,-17),FAR=v(7.4,123,-110),CAM=v(7.3,124,-19.5); // CAM: tengah, dari arah pintu
  const fade=document.body.appendChild(Object.assign(document.createElement('div'),{id:'fade'}));
  let model,mixer,doors=[],pivot,ship,phase=null,t=0,last=performance.now(),on=false;
  function load(){if(!model){model=custom.abandoned_space_market||new T.Group();model.scale.setScalar(K);sc.add(model);
      model.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;if(o.material.userData.boost)o.material.emissive.set(0)}});
      mixer=new T.AnimationMixer(model);for(const c of model.animations||[]){if(c.name.startsWith('dock_platform'))continue;const a=mixer.clipAction(c).play();if(c.name.startsWith('door_')){a.paused=true;doors.push(a)}}
      const pad=model.getObjectByName('dock_platform');pivot=new T.Group();model.add(pivot);
      if(pad){model.updateMatrixWorld(true);const c=model.worldToLocal(new T.Box3().setFromObject(pad).getCenter(v(0,0,0)));pivot.position.set(c.x,0,c.z);pivot.attach(pad);PAD.x=CAM.x=c.x*K;PAD.z=c.z*K;padTop=(pad.geometry?(pad.geometry.computeBoundingBox(),pad.geometry.boundingBox.clone().applyMatrix4(pad.matrixWorld)):new T.Box3().setFromObject(pad)).max.y;spot.position.set(PAD.x+7,PAD.y+13,PAD.z-5);spot.target.position.copy(PAD)
        pad.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})}
      model.traverse(o=>{if(o.isMesh)o.receiveShadow=true})}
    if(ship)sc.remove(ship);ship=build('player');ship.traverse(o=>{if(o.isMesh)o.castShadow=true});ship.rotation.order='YXZ';sc.add(ship);
    // bagian bawah pesawat menempel di permukaan platform saat diam
    if(padTop!==null){ship.updateMatrixWorld(true);PAD.y=padTop-new T.Box3().setFromObject(ship).min.y}
    api=exhaust.clone(true);api.position.set(0,0,0);api.rotation.set(0,0,0);api.visible=true;ship.add(api)}
  let api,padTop=null;
  const nyala=k=>api.children.forEach(m=>{m.visible=!m.userData.booster;m.scale.z=m.userData.len*k*(.85+Math.random()*.3)});
  const door=k=>doors.forEach(a=>a.time=k*a.getClip().duration*.999);
  // putar 1,5x sambil naik 0,036 satuan model; animasi 'dock_platform' di .glb belum dipakai
  function platform(k){const up=ease(k,0,1)*.036*K,a=ease(k,0,1)*Math.PI*3;pivot.position.y=up/K;pivot.rotation.y=a;return[up,a]}
  const look=(from,to)=>{cam.position.copy(from);cam.lookAt(to)};
  function clear(){[...E,...B,...U].forEach(o=>S.remove(o.m));E=[];B=[];U=[];hadronStop();mouse.down=false;for(const k in keys)keys[k]=false}
  function start(p){clear();load();on=true;phase=p;t=0;st='shop';msg.style.display='none'}
  function room(){phase='room';t=0;fade.style.opacity=0;door(0);ship.position.copy(PAD);ship.rotation.y=0;platform(0);market();msg.className='toko'}
  function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(!on)return;
    cam.aspect=innerWidth/innerHeight;cam.fov=phase==='room'||(phase==='out'&&t<4.5)?78:55;cam.updateProjectionMatrix();t+=dt;
    if(phase==='travel'){fade.style.opacity=1;fade.textContent='ABANDONED SPACE MARKET';if(t>1.5){phase='in';t=0;fade.textContent=''}}
    else if(phase==='in'){fade.style.opacity=Math.max(1-t*2,(t-6)*2);door(ease(t,.3,1.8)-ease(t,5,6));
      ship.rotation.y=0;if(t<3.8)ship.position.lerpVectors(FAR,DOOR,ease(t,0,3.8));else ship.position.lerpVectors(DOOR,PAD,ease(t,3.8,5));
      if(t<3.8)look(ship.position.clone().add(v(0,9,-28)),DOOR);else look(CAM,ship.position);
      if(t>6.5)room()}
    else if(phase==='room'){look(CAM,PAD)}
    else if(phase==='out'){const [up,a]=platform(Math.min(1,t/3)),TOP=PAD.clone().setY(PAD.y+up);ship.rotation.y=a;
      door(ease(t,3,4.3)-ease(t,7,8));if(t<4.5){ship.position.copy(TOP);look(CAM,PAD)}else{ship.position.lerpVectors(TOP,DOOR,ease(t,4.5,5.5));if(t>5.5)ship.position.lerpVectors(DOOR,FAR,ease(t,5.5,7.5));look(v(20,134,-75),DOOR)}
      fade.style.opacity=(t-8)*1.5;if(t>9){on=false;phase=null;inv=3;unpause();fade.style.opacity=0}}
    if(phase==='in')nyala(1-.6*ease(t,3.8,5));else if(phase==='out')nyala(t<4.5?.4:1.4);else nyala(.4);
    mixer.update(dt)}
  requestAnimationFrame(frame);
  const render=R.render.bind(R);R.render=(s,c)=>on?render(sc,cam):render(s,c);
  addEventListener('mousedown',()=>{if(st!=='shop')return;if(phase==='in')room();else if(phase==='out')t=Math.max(t,8)});
  return {enter(){start('travel')},resume(){start('room');P.position.set(0,4,-4);P.visible=true;cine=null;thrust=1;room()},
    leave(){msg.className='';msg.style.display='none';st='shop';phase='out';t=0},off(){on=false;phase=null;fade.style.opacity=0;msg.className=''},get on(){return on}}})();
