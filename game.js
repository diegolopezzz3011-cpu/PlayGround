
function buildEnemies(){
  let serial=0;const positions=[];
  // A broad crescent keeps the yard readable while enemies occupy the full arena.
  for(let i=0;i<28;i++){const t=-1.36+(i/27)*2.72,r=20+(i*17%15);positions.push([Math.sin(t)*r,26-Math.cos(t)*r]);}
  enemyTypes.forEach(type=>{for(let n=0;n<type.count;n++){
    const [x,z]=positions[serial++];const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
    root.scale.setScalar(type.scale);root.userData={type,health:type.hp,maxHealth:type.hp,origin:new THREE.Vector3(x,0,z),phase:serial*2.13,shotTimer:1.1+(serial%5)*.48,dead:false,flash:0};
    const meshes=[];const main=mat(type.color,.82),cloth=mat(type.key==='zombie'?0x3d4935:type.key==='demon'?0x651e1e:0x3b4443),accent=mat(type.accent,.52,.22),black=mat(0x15191a,.5),eye=new THREE.MeshStandardMaterial({color:type.accent,emissive:type.accent,emissiveIntensity:type.key==='demon'?3:1.6,roughness:.25});
    const part=(mesh)=>{mesh.userData.enemy=root;meshes.push(mesh);return mesh};
    const torso=part(box(root,0,1.05,0,.63,.78,.37,main));
    if(type.key==='soldier'){
      box(root,0,1.18,.202,.42,.23,.035,cloth);cyl(root,0,1.62,0,.31,.28,.28,mat(0x3b4140),10);box(root,0,1.43,0,.57,.12,.4,accent);
      for(const s of [-1,1]){cyl(root,s*.4,1.09,0,.13,.15,.65,cloth,8);ball(root,s*.4,.72,0,.12,main);box(root,s*.2,.36,0,.22,.63,.25,black);box(root,s*.2,.07,.06,.27,.14,.4,main);}
      // distinctive compact shotgun across the chest
      const gun=box(root,.4,1.03,-.2,.57,.12,.14,black);gun.rotation.z=-.12;box(root,.68,1.04,-.2,.17,.09,.1,accent);
      box(root,0,1.78,0,.51,.19,.47,main);box(root,0,1.68,.18,.26,.08,.09,black);box(root,0,1.79,.23,.12,.045,.025,eye);
      box(root,-.08,.3,.16,.11,.05,.03,accent);box(root,.08,.3,.16,.11,.05,.03,accent);
    }else if(type.key==='zombie'){
      // hulking hunched corpse, ragged shoulder plates and heavy gun
      torso.scale.set(1.18,1.16,1);torso.position.y=1.06;box(root,0,1.18,.2,.51,.33,.05,cloth);
      for(const s of [-1,1]){ball(root,s*.48,1.42,0,.26,main,9);cyl(root,s*.47,1.14,0,.19,.2,.72,main,8);box(root,s*.2,.39,0,.25,.7,.29,cloth);box(root,s*.2,.07,.06,.31,.14,.39,main);}
      ball(root,0,1.82,.03,.32,main,10);box(root,0,1.66,.27,.3,.12,.13,cloth);for(const s of [-1,1])ball(root,s*.12,1.86,.31,.055,eye,8);
      box(root,.42,1.01,-.2,.66,.18,.19,black);box(root,.77,1.03,-.2,.2,.13,.13,accent);box(root,.14,.93,-.2,.17,.2,.16,cloth);
      for(let i=0;i<3;i++)box(root,(i-1)*.15,1.43,.23,.08,.17,.06,accent);
    }else{
      // lean red predator with long arms, horns and a luminous laser maw
      torso.scale.set(.9,1.08,.9);for(const s of [-1,1]){cyl(root,s*.37,1.08,0,.11,.17,.67,main,8);ball(root,s*.37,.72,0,.13,accent,8);box(root,s*.2,.34,0,.18,.6,.2,main);box(root,s*.2,.06,.04,.24,.12,.32,cloth);}
      ball(root,0,1.78,.02,.31,main,10);for(const s of [-1,1]){const horn=cyl(root,s*.22,2.04,-.02,.025,.13,.37,accent,7);horn.rotation.z=-s*.35;ball(root,s*.12,1.84,.29,.05,eye,8)}
      box(root,0,1.62,.27,.3,.11,.12,eye);box(root,0,1.62,.34,.19,.035,.025,black);for(let j=-2;j<=2;j++)box(root,j*.055,1.61,.36,.022,.06,.018,mat(0xffc9a2));
      for(let i=0;i<3;i++)box(root,(i-1)*.16,1.2,.18,.08,.1,.08,accent);
    }
    // separate soft target hull means hits register on the entire silhouette
    const hull=part(new THREE.Mesh(new THREE.CapsuleGeometry(.38,.9,3,7),new THREE.MeshBasicMaterial({transparent:true,opacity:0,colorWrite:false,depthWrite:false})));hull.position.y=1.02;hull.userData.enemy=root;
    root.userData.meshes=meshes;root.userData.visuals=[];root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;root.userData.visuals.push(o)}});
    enemies.push(root);enemyMeshes.push(...meshes);
  }});
}
function bindUI(){
  $('#start-button').addEventListener('click',startGame);$('#resume-button').addEventListener('click',resumeGame);$('#restart-button').addEventListener('click',restartGame);$('#pause-button').addEventListener('click',togglePause);$('#reload-button').addEventListener('click',reload);
  $('#sound-toggle').addEventListener('click',()=>{soundOn=!soundOn;$('#sound-toggle').innerHTML=`♫ <span>SOUND ${soundOn?'ON':'OFF'}</span>`;if(soundOn)beep(380,.07,.025)});
  document.querySelectorAll('.weapon-switch button').forEach(b=>b.addEventListener('click',()=>setWeapon(+b.dataset.weapon)));
  const fire=$('#fire-button');fire.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();beginCharge()});fire.addEventListener('pointerup',e=>{e.preventDefault();e.stopPropagation();releaseCharge()});fire.addEventListener('pointercancel',releaseCharge);fire.addEventListener('contextmenu',e=>e.preventDefault());
  const joyEl=$('#joystick'),knob=$('#joy-knob');joyEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();joy.active=true;joyEl.setPointerCapture(e.pointerId);moveJoy(e,joyEl,knob)});joyEl.addEventListener('pointermove',e=>{if(joy.active)moveJoy(e,joyEl,knob)});for(const ev of ['pointerup','pointercancel'])joyEl.addEventListener(ev,()=>{joy.active=false;joy.x=joy.y=0;knob.style.transform='translate(-50%,-50%)'});
}
function moveJoy(e,el,knob){const r=el.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=34,len=Math.hypot(dx,dy)||1,m=Math.min(max,len);joy.x=dx/Math.max(max,len);joy.y=dy/Math.max(max,len);knob.style.transform=`translate(calc(-50% + ${dx/len*m}px),calc(-50% + ${dy/len*m}px))`}
function startGame(){if(ended)return;$('#start-screen').classList.remove('visible');started=true;paused=false;gameStart=performance.now();clock.getDelta();if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume();if(innerWidth>800&&renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock();toast('SECTOR 07 // ENGAGE');}
function togglePause(){if(!started||ended)return;if(paused)resumeGame();else{paused=true;charging=false;$('#charge-fill').style.width='0%';$('#pause-stats b').textContent=enemies.filter(e=>!e.userData.dead).length;$('#pause-screen').classList.add('visible');document.exitPointerLock?.()}}
function resumeGame(){paused=false;$('#pause-screen').classList.remove('visible');if(innerWidth>800)renderer.domElement.requestPointerLock?.()}
function restartGame(){location.reload()}
function keyDown(e){if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code==='Space')beginCharge();if(e.code==='KeyR')reload();if(e.code==='Escape'&&started)togglePause();if(e.code==='Digit1')setWeapon(0);if(e.code==='Digit2')setWeapon(1);if(e.code==='Digit3')setWeapon(2)}
function keyUp(e){keys[e.code]=false;if(e.code==='Space')releaseCharge()}
function canvasPointerDown(e){if(!started||paused||ended)return;if(document.pointerLockElement===renderer.domElement){if(e.button===0)beginCharge();return}if(e.pointerType==='touch'){look.active=true;look.x=e.clientX;look.y=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);return}if(e.button===0){look.active=true;look.x=e.clientX;look.y=e.clientY;beginCharge()}}
function canvasPointerMove(e){if(!started||paused)return;if(document.pointerLockElement===renderer.domElement){player.yaw-=e.movementX*.0022;player.pitch=clamp(player.pitch-e.movementY*.0018,-1.18,1.18);return}if(look.active){const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;player.yaw-=dx*.004;player.pitch=clamp(player.pitch-dy*.003,-1.12,1.12)}}
function canvasPointerUp(e){if(look.active)look.active=false;if(e.pointerType==='mouse'&&e.button===0)releaseCharge()}
function setWeapon(n){if(n===currentWeapon||n<0||n>2)return;currentWeapon=n;charging=false;reloading=false;const w=weapons[n];$('#weapon-index').textContent=`0${n+1} / 03`;$('#weapon-name').innerHTML=`${w.name} <small>${w.kind}</small>`;$('#ammo-loaded').textContent=w.ammo;$('#charge-label').textContent='READY';$('#charge-fill').style.width='0%';document.querySelectorAll('.weapon-switch button').forEach((b,i)=>b.classList.toggle('selected',i===n));makeWeapon(n);beep(210+n*90,.045,.025)}
function reload(){const w=weapons[currentWeapon];if(!started||paused||ended||reloading||w.ammo===[10,15,5][currentWeapon])return;reloading=true;charging=false;$('#charge-label').textContent='RELOADING';toast('RELOADING');setTimeout(()=>{if(ended)return;w.ammo=[10,15,5][currentWeapon];reloading=false;$('#ammo-loaded').textContent=w.ammo;$('#charge-label').textContent='READY';beep(260,.08,.04)},850+currentWeapon*180)}
function beginCharge(){if(!started||paused||ended||reloading||charging)return;if(weapons[currentWeapon].ammo<=0){reload();return}charging=true;chargeStart=performance.now();}
function releaseCharge(){if(!charging)return;charging=false;if(!started||paused||ended)return;const w=weapons[currentWeapon],charge=clamp((performance.now()-chargeStart)/1000/w.charge,0,1);fireWeapon(charge)}
function fireWeapon(charge=0){if(!started||paused||ended||reloading)return;const w=weapons[currentWeapon],now=performance.now()/1000;if(now-lastShot<w.rate*.64)return;if(w.ammo<=0){reload();return}lastShot=now;w.ammo--;$('#ammo-loaded').textContent=w.ammo;$('#charge-label').textContent=charge>.8?'OVERCHARGE':charge>.18?'CHARGED':'READY';$('#charge-fill').style.width='0%';screenShake=.055+charge*.14;weaponModel.position.z=-.72+screenShake*.3;setTimeout(()=>{if(weaponModel)weaponModel.position.z=-.72},75);muzzleBurst(w,charge);beep([105,145,75][currentWeapon],.1,.055);const pellets=w.pellets,spread=w.spread*(1-charge*.7),damage=w.damage*(1+charge*1.7);let hitAny=false;
  for(let i=0;i<pellets;i++){camera.getWorldDirection(forward);forward.x+=(Math.random()-.5)*spread;forward.y+=(Math.random()-.5)*spread;forward.z+=(Math.random()-.5)*spread;forward.normalize();raycaster.set(camera.position,forward);raycaster.far=60;const hits=raycaster.intersectObjects(enemyMeshes,false);let end=camera.position.clone().addScaledVector(forward,Math.min(raycaster.far,45));if(hits.length){const target=hits[0].object.userData.enemy;if(target&&!target.userData.dead){end.copy(hits[0].point);damageEnemy(target,damage*(pellets>1?.48:1));hitAny=true}}if(i===0||hits.length)addTracer(camera.position.clone().add(forward.clone().multiplyScalar(.55)),end,w.color)}
  if(hitAny)showHit();if(w.ammo===0)toast('MAGAZINE EMPTY // RELOADING');updateHud();}
function damageEnemy(enemy,amount){if(enemy.userData.dead)return;enemy.userData.health-=amount;enemy.userData.flash=.13;enemy.scale.setScalar(enemy.userData.type.scale*1.08);setTimeout(()=>{if(!enemy.userData.dead)enemy.scale.setScalar(enemy.userData.type.scale)},75);if(enemy.userData.health<=0){enemy.userData.dead=true;kills++;scene.remove(enemy);const i=enemies.indexOf(enemy);if(i>=0)enemies.splice(i,1);enemyMeshes=enemyMeshes.filter(m=>m.userData.enemy!==enemy);showHit(true);beep(80,.11,.045);$('#enemy-count').textContent=enemies.length;$('#pause-stats b').textContent=enemies.length;if(enemies.length===0)finishGame(true)}else beep(300,.035,.017)}
function muzzleBurst(w,charge){const pos=new THREE.Vector3();weaponModel.localToWorld(pos.set(0,.005,-.82));const flash=new THREE.PointLight(w.color,3+charge*15,3+charge*4,2);flash.position.copy(pos);scene.add(flash);setTimeout(()=>scene.remove(flash),65);const ring=new THREE.Mesh(new THREE.SphereGeometry(.1+charge*.15,8,6),new THREE.MeshBasicMaterial({color:w.color,transparent:true,opacity:.7}));ring.position.copy(pos);scene.add(ring);setTimeout(()=>{scene.remove(ring);ring.geometry.dispose();ring.material.dispose()},85)}
function addTracer(start,end,color){const geometry=new THREE.BufferGeometry().setFromPoints([start,end]),material=new THREE.LineBasicMaterial({color,transparent:true,opacity:.88});const line=new THREE.Line(geometry,material);scene.add(line);shots.push({line,life:.065,max:.065});}
function showHit(kill=false){const el=$('#hit-marker');el.classList.remove('show');void el.offsetWidth;el.textContent=kill?'✕':'✛';el.classList.add('show')}
function updateHud(){const h=$('#health-value');h.textContent=Math.ceil(health);$('#health-bar').style.width=`${health}%`;$('#health-bar').style.background=health<30?'#ff5147':'var(--lime)';$('#armor-value').textContent=Math.ceil(armor)}
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1350)}
function update(dt,time){
  // Camera aim and player locomotion
  camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
  if(started&&!paused&&!ended){
    const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;
    const s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;forward.set(-Math.sin(player.yaw),0,-Math.cos(player.yaw));right.set(Math.cos(player.yaw),0,-Math.sin(player.yaw));const moveX=forward.x*f+right.x*s,moveZ=forward.z*f+right.z*s,len=Math.hypot(moveX,moveZ);
    if(len>.02){const speed=(keys.ShiftLeft||keys.ShiftRight)?8.3:5.8;camera.position.x=clamp(camera.position.x+moveX/len*speed*dt,-39,39);camera.position.z=clamp(camera.position.z+moveZ/len*speed*dt,-39,39)}
    if(charging){const ratio=clamp((performance.now()-chargeStart)/1000/weapons[currentWeapon].charge,0,1);$('#charge-fill').style.width=`${ratio*100}%`;$('#charge-label').textContent=ratio>=.99?'FULL CHARGE':ratio>.1?'CHARGING':'HOLD TO CHARGE'}
    if(keys.ArrowLeft)player.yaw+=dt*1.7;if(keys.ArrowRight)player.yaw-=dt*1.7;
    const moving=len>.02;camera.position.y=1.68+(moving?Math.sin(time*10)*.025:Math.sin(time*1.2)*.008);
    updateEnemies(dt,time);updateShots(dt);if(health<=0)finishGame(false);
  } else if(!started){camera.position.y=1.68+Math.sin(time*.65)*.06;camera.rotation.y=Math.sin(time*.15)*.04}
  weaponModel?.position.lerp(new THREE.Vector3(.46,-.37+Math.sin(time*3)*.005,-.72),.12);
  if(screenShake>0){screenShake=Math.max(0,screenShake-dt*.85);camera.position.x+=Math.sin(time*87)*screenShake*.035;camera.position.y+=Math.cos(time*93)*screenShake*.025}
  shots.forEach(s=>{if(!s.enemyShot){s.life-=dt;s.line.material.opacity=Math.max(0,s.life/s.max)}});for(let i=shots.length-1;i>=0;i--)if(!shots[i].enemyShot&&shots[i].life<=0){scene.remove(shots[i].line);shots[i].line.geometry.dispose();shots[i].line.material.dispose();shots.splice(i,1)}
}
function updateEnemies(dt,time){
  damageCooldown=Math.max(0,damageCooldown-dt);
  for(const enemy of enemies){const data=enemy.userData,type=data.type,dx=camera.position.x-enemy.position.x,dz=camera.position.z-enemy.position.z,dist=Math.hypot(dx,dz);data.phase+=dt*(type.speed>.9?1.1:.72);
    const patrolRadius=dist<9?0:1.6;let tx=data.origin.x+Math.sin(data.phase)*patrolRadius,tz=data.origin.z+Math.cos(data.phase*.8)*patrolRadius;
    if(dist>8&&dist<22){tx+=(camera.position.x-enemy.position.x)*.12;tz+=(camera.position.z-enemy.position.z)*.12}
    const oldX=enemy.position.x,oldZ=enemy.position.z;enemy.position.x+=(tx-enemy.position.x)*Math.min(1,dt*.65);enemy.position.z+=(tz-enemy.position.z)*Math.min(1,dt*.65);enemy.position.x=clamp(enemy.position.x,-40,40);enemy.position.z=clamp(enemy.position.z,-40,40);
    enemy.rotation.y=Math.atan2(dx,dz);enemy.position.y=Math.sin(data.phase*2)*.035;
    data.shotTimer-=dt;if(data.shotTimer<=0&&dist<34){data.shotTimer=(type.key==='demon'?1.7:type.key==='zombie'?2.6:2.1)+Math.random()*1.4;fireEnemy(enemy,dist)}
  }
}
function fireEnemy(enemy,dist){const type=enemy.userData.type,from=enemy.position.clone().add(new THREE.Vector3(0,type.key==='demon'?1.65:1.3,0));const target=camera.position.clone();target.y+=.1;target.x+=(Math.random()-.5)*Math.min(2.6,dist*.12);target.z+=(Math.random()-.5)*Math.min(2.6,dist*.12);const dir=target.sub(from).normalize(),color=type.key==='soldier'?0xffb44f:type.key==='zombie'?0xa1d36f:0xff3e34;
  const orb=new THREE.Mesh(new THREE.SphereGeometry(type.key==='demon'?.16:.115,8,6),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.92}));orb.position.copy(from);scene.add(orb);shots.push({orb,from,dir,speed:type.key==='soldier'?15:11,damage:type.damage,life:3,max:3,enemyShot:true,color});
}
function updateShots(dt){for(let i=shots.length-1;i>=0;i--){const s=shots[i];if(!s.enemyShot)continue;s.life-=dt;s.orb.position.addScaledVector(s.dir,s.speed*dt);if(s.life<=0){scene.remove(s.orb);s.orb.geometry.dispose();s.orb.material.dispose();shots.splice(i,1);continue}if(s.orb.position.distanceTo(camera.position)<.48){scene.remove(s.orb);s.orb.geometry.dispose();s.orb.material.dispose();shots.splice(i,1);takeDamage(s.damage);}}
}
function takeDamage(amount){if(damageCooldown>0||paused||ended)return;damageCooldown=.16;const absorbed=Math.min(armor,amount*.68);armor-=absorbed;health=Math.max(0,health-(amount-absorbed));updateHud();$('#damage-flash').style.opacity='.9';setTimeout(()=>$('#damage-flash').style.opacity='0',110);screenShake=.12;beep(57,.12,.045);if(health<=30)toast('CRITICAL VITALS // MOVE');}
function finishGame(won){if(ended)return;ended=true;paused=false;charging=false;elapsed=(performance.now()-gameStart)/1000;const mins=String(Math.floor(elapsed/60)).padStart(2,'0'),secs=String(Math.floor(elapsed%60)).padStart(2,'0');$('#end-time').textContent=`${mins}:${secs}`;$('#end-kills').textContent=kills;$('#end-eyebrow').textContent=won?'SECTOR 07 // CLEARED':'SIGNAL LOST // KIA';$('#end-title').innerHTML=won?'YARD<br>SECURED<span>.</span>':'RUN<br>ENDED<span>.</span>';$('#end-copy').textContent=won?'The yard is quiet. For now.':'The yard is still crawling. Get back out there.';$('#end-screen').classList.add('visible');document.exitPointerLock?.()}
function beep(freq=160,duration=.07,volume=.025){if(!soundOn)return;try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume();const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sawtooth';osc.frequency.setValueAtTime(freq,audioCtx.currentTime);osc.frequency.exponentialRampToValueAtTime(Math.max(35,freq*.48),audioCtx.currentTime+duration);gain.gain.setValueAtTime(volume,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+duration)}catch{}}
function resize(){if(!camera||!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.35:1.7));renderer.setSize(innerWidth,innerHeight);}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04),time=now/1000;update(dt,time);renderer.render(scene,camera);}
setup();
