import * as THREE from 'three';
import './style.css';

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111c21);
scene.fog = new THREE.FogExp2(0x111c21, 0.022);
const camera = new THREE.PerspectiveCamera(66, innerWidth/innerHeight, .1, 150);
camera.position.set(0, 4, 8);

scene.add(new THREE.HemisphereLight(0x9fb5c0,0x202321,1.55));
const moon = new THREE.DirectionalLight(0xb6c8d0,2.1);
moon.position.set(-12,24,10); moon.castShadow=true; moon.shadow.mapSize.set(2048,2048);
moon.shadow.camera.left=-35;moon.shadow.camera.right=35;moon.shadow.camera.top=35;moon.shadow.camera.bottom=-35;
scene.add(moon);

const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const mats={
  asphalt:mat(0x30383a), pavement:mat(0x777b73), wall:mat(0x8c8778), dark:mat(0x283236),
  window: new THREE.MeshStandardMaterial({color:0x243a42,emissive:0x172b31,roughness:.3}),
  sand:mat(0x9a8b70), green:mat(0x465a46), gold:mat(0xc8a86d), red:mat(0x9c4035)
};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120),mats.asphalt);
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

function box(x,y,z,sx,sy,sz,material,shadow=true){
  const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);
  m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;
}
function building(x,z,w,d,h,seed=0){
  box(x,h/2,z,w,h,d,mats.wall);
  const floors=Math.max(2,Math.floor(h/3));
  for(let f=0;f<floors;f++) for(let c=0;c<Math.max(2,Math.floor(w/2.8));c++){
    const wx=x-w/2+1.3+c*2.8, wy=1.3+f*2.8;
    if(Math.abs(wx-x)<w/2-.5) box(wx,wy,z-d/2-.035,.95,1.35,.08,mats.window,false);
  }
  box(x,h+.15,z,w+.3,.3,d+.3,mats.dark);
  // Rooftop water tanks and parapet details
  if(seed%2===0){const tank= new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,1.4,12),mats.dark);tank.position.set(x+w*.25,h+.95,z);scene.add(tank);}
}
function lamp(x,z){
  box(x,2.5,z,.12,5,.12,mats.dark,false);
  const bulb=new THREE.PointLight(0xd7bd88,13,13,2);bulb.position.set(x,4.8,z);scene.add(bulb);
  const orb=new THREE.Mesh(new THREE.SphereGeometry(.14,8,8),new THREE.MeshBasicMaterial({color:0xffd99a}));orb.position.copy(bulb.position);scene.add(orb);
}
function car(x,z,color=0x6b7474){
  const body=box(x,.7,z,2.1,.75,4,mat(color),true);
  box(x,1.25,z-.2,1.7,.65,2.0,mat(0x26363a),false);
  for(const dx of [-.9,.9])for(const dz of [-1.25,1.25]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),mat(0x15191a));
    wheel.rotation.z=Math.PI/2;wheel.position.set(x+dx,.38,z+dz);scene.add(wheel);
  }
  return body;
}
// DHA-inspired street grid and recognizable Karachi atmosphere.
building(-13,-13,13,10,13,0);building(13,-14,12,10,17,1);
building(-14,13,12,11,10,2);building(14,14,13,11,15,3);
building(-28,0,9,18,12,4);building(28,0,9,18,14,5);
building(0,-29,18,8,11,6);building(0,29,18,8,12,7);
for(let x=-22;x<=22;x+=11){box(x,.12,-3,.16,.04,42,mat(0xc0b78f),false);}
for(let z=-22;z<=22;z+=11){box(-3,.12,z,42,.04,.16,mat(0xc0b78f),false);}
for(const [x,z] of [[-8,-8],[8,-8],[-8,8],[8,8],[-22,-20],[22,20]]) lamp(x,z);
car(-5,-4,0x59656a);car(6,3,0x6f5144);car(-19,5,0x747a72);car(18,-7,0x414f55);
for(let i=0;i<18;i++){
  const x=(Math.random()-.5)*44,z=(Math.random()-.5)*44;
  if(Math.abs(x)<8&&Math.abs(z)<8)continue;
  const trunk=box(x,.65,z,.35,1.3,.35,mat(0x493b2d),false);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.15,8,7),mats.green);crown.position.set(x,2,z);crown.castShadow=true;scene.add(crown);
}

// Player and camera rig
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.95,4,8),mat(0x344d54));body.position.y=1.05;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.29,12,10),mat(0x9c8068));head.position.y=1.86;head.castShadow=true;player.add(head);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.65,.8,.3),mat(0x4b5147));pack.position.set(0,1.1,.43);player.add(pack);
const gun=new THREE.Mesh(new THREE.BoxGeometry(.13,.15,.72),mat(0x1c2427));gun.position.set(.42,1.25,-.35);player.add(gun);
player.position.set(0,0,13);
let yaw=0,pitch=-.12,health=100,armour=50,ammo=12,reserve=48,medkits=1,score=0;
let gameStarted=false,paused=false,ended=false,objectiveDone=false,fireCooldown=0,reloadTimer=0,damageCooldown=0;
const keys={};let pointerLocked=false;
const zombies=[],pickups=[],particles=[];
const clock=new THREE.Clock();

function zombie(x,z,type='standard'){
  const group=new THREE.Group();scene.add(group);group.position.set(x,0,z);
  const heavy=type==='heavy',fast=type==='fast';
  const skin=mat(heavy?0x586b58:0x68745f);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(heavy?.52:.39,heavy?1.0:.75,4,7),skin);torso.position.y=1.0;torso.castShadow=true;group.add(torso);
  const face=new THREE.Mesh(new THREE.SphereGeometry(.27,10,8),mat(0x7d8a70));face.position.y=1.78;group.add(face);
  const eyeMat=new THREE.MeshBasicMaterial({color:0xc58b62});
  for(const sx of [-.1,.1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,6,6),eyeMat);eye.position.set(sx,1.8,-.24);group.add(eye);}
  const armMat=skin;
  for(const sx of [-.48,.48]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.7,3,6),armMat);arm.position.set(sx,1.0,-.03);arm.rotation.z=sx>0?-.25:.25;group.add(arm);}
  const enemy={group,type,hp:heavy?150:fast?55:85,speed:heavy?1.15:fast?2.8:1.8,state:'dormant',attack:0,stun:0,phase:Math.random()*6};
zombies.push(enemy);return enemy;
}
zombie(-7,1);zombie(10,-1,'fast');zombie(-17,-7);zombie(18,9,'heavy');zombie(3,-17);zombie(-22,10,'fast');

function pickup(x,z,type){
  const colors={ammo:0xd6b56d,medkit:0xb85a50,armour:0x7095a0,radio:0x8ab6a2};
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(.65,.55,.65),new THREE.MeshStandardMaterial({color:colors[type],emissive:colors[type],emissiveIntensity:.16}));
  mesh.position.set(x,.55,z);mesh.castShadow=true;scene.add(mesh);pickups.push({mesh,type,active:true});
}
pickup(5,11,'ammo');pickup(-10,-2,'medkit');pickup(16,4,'armour');pickup(-2,-20,'radio');

function toast(msg){const t=$('toast');t.textContent=msg;t.classList.remove('hidden');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.add('hidden'),1900);}
function updateHUD(){
  $('healthText').textContent=Math.max(0,Math.round(health));$('healthBar').style.width=Math.max(0,health)+'%';
  $('armourText').textContent=Math.round(armour);$('armourBar').style.width=armour+'%';
  $('ammo').innerHTML=`${ammo} <span>/ ${reserve}</span>`;$('medkits').textContent=medkits;$('reserve').textContent=reserve;
  $('wave').textContent=`INFECTED: ${zombies.filter(z=>z.hp>0).length}`;
}
function startGame(){
  $('menu').classList.add('hidden');$('hud').classList.remove('hidden');gameStarted=true;paused=false;
  toast('MISSION STARTED — LOCATE THE EMERGENCY TRANSMITTER');
  renderer.domElement.requestPointerLock?.();
}
$('start').onclick=startGame;
$('pause').onclick=()=>setPaused(true);
$('resume').onclick=()=>setPaused(false);
$('restart').onclick=()=>location.reload();
$('again').onclick=()=>location.reload();
function setPaused(v){paused=v;if(v){document.exitPointerLock?.();$('pauseScreen').classList.remove('hidden');}else{$('pauseScreen').classList.add('hidden');renderer.domElement.requestPointerLock?.();}}
document.addEventListener('pointerlockchange',()=>pointerLocked=document.pointerLockElement===renderer.domElement);
document.addEventListener('mousemove',e=>{if(pointerLocked&&!paused){yaw-=e.movementX*.0022;pitch=Math.max(-.55,Math.min(.35,pitch-e.movementY*.0018));}});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&gameStarted&&!ended)setPaused(!paused);if(e.code==='KeyR')reload();if(e.code==='KeyE')interact();if(e.code==='KeyH')heal();});
document.addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('click',()=>{if(gameStarted&&!paused&&!ended&&!pointerLocked)renderer.domElement.requestPointerLock?.();else if(pointerLocked)shoot();});
document.addEventListener('mousedown',e=>{if(e.button===0&&pointerLocked&&gameStarted&&!paused&&!ended)shoot();});
function reload(){if(reloadTimer>0||ammo===12||reserve<=0)return;reloadTimer=1.15;toast('RELOADING');}
function heal(){if(medkits>0&&health<100){medkits--;health=Math.min(100,health+45);updateHUD();toast('MEDKIT USED');}}
function shoot(){
  if(fireCooldown>0||reloadTimer>0)return;
  if(ammo<=0){toast('NO AMMUNITION — PRESS R');return;}
  ammo--;fireCooldown=.22;
  const origin=player.position.clone();origin.y+=1.35;
  const dir=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));
  let target=null,best=2.4;
  for(const z of zombies){if(z.hp<=0)continue;const delta=z.group.position.clone().sub(origin);const dist=delta.length();delta.y=0;const along=delta.dot(dir);const side=delta.clone().sub(dir.clone().multiplyScalar(along)).length();if(along>0&&along<19&&side<best){best=side;target=z;}}
  if(target){target.hp-=42;target.stun=.32;target.state='stunned';toast(target.hp<=0?'INFECTED NEUTRALIZED':'TARGET HIT');if(target.hp<=0){score+=100;toast('+100 — AREA THREAT CLEARED');}}
  updateHUD();
}
function damage(amount){
  if(damageCooldown>0)return;damageCooldown=.8;
  const absorbed=Math.min(armour,amount*.65);armour-=absorbed;health-=amount-absorbed;
  $('damageFlash').style.background='rgba(170,30,22,.24)';setTimeout(()=>$('damageFlash').style.background='rgba(170,30,22,0)',140);
  updateHUD();if(health<=0)finish(false);
}
function interact(){
  if(!gameStarted||paused||ended)return;
  let nearest=null,dist=2.2;
  for(const p of pickups){if(!p.active)continue;const d=p.mesh.position.distanceTo(new THREE.Vector3(player.position.x,.5,player.position.z));if(d<dist){dist=d;nearest=p;}}
  if(nearest){
    nearest.active=false;nearest.mesh.visible=false;
    if(nearest.type==='ammo'){reserve+=24;toast('AMMUNITION COLLECTED +24');}
    if(nearest.type==='medkit'){medkits++;toast('MEDKIT ADDED');}
    if(nearest.type==='armour'){armour=Math.min(100,armour+50);toast('ARMOUR RESTORED');}
    if(nearest.type==='radio'){objectiveDone=true;$('objective').textContent='Reach the evacuation checkpoint';toast('TRANSMITTER ONLINE — CHECKPOINT UPDATED');}
    updateHUD();return;
  }
  if(objectiveDone&&player.position.length()<5){finish(true);}
}
function finish(success){ended=true;paused=true;document.exitPointerLock?.();$('endTitle').textContent=success?'MISSION COMPLETE':'MISSION FAILED';$('endCopy').textContent=success?'Emergency communications restored. The rescue team has received your signal.':'Your field operation has ended. Regroup and try again.';$('endScreen').classList.remove('hidden');}
function updatePlayer(dt){
  const forward=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,Math.sin(yaw));
  const move=new THREE.Vector3();
  if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
  if(move.lengthSq()>0){move.normalize();const speed=keys.ShiftLeft?8:5;player.position.addScaledVector(move,speed*dt);player.rotation.y=Math.atan2(move.x,move.z);}
  player.position.x=THREE.MathUtils.clamp(player.position.x,-32,32);player.position.z=THREE.MathUtils.clamp(player.position.z,-32,32);
  // Camera follows behind the player.
  const desired=new THREE.Vector3(player.position.x-Math.sin(yaw)*7,player.position.y+4.2,player.position.z+Math.cos(yaw)*7);
  camera.position.lerp(desired,1-Math.pow(.001,dt));
  const look=new THREE.Vector3(player.position.x+Math.sin(yaw)*4,player.position.y+1.35+pitch*5,player.position.z-Math.cos(yaw)*4);
  camera.lookAt(look);
}
function updateZombies(dt,t){
  for(const z of zombies){
    if(z.hp<=0){z.group.visible=false;continue;}
    const p=z.group.position,dx=player.position.x-p.x,dz=player.position.z-p.z,d=Math.hypot(dx,dz);
    if(z.stun>0){z.stun-=dt;z.state='stunned';continue;}
    if(d<15)z.state='pursuing';
    if(z.state==='dormant'&&d<10)z.state='awakening';
    if(z.state==='awakening')z.state='pursuing';
    if(z.state==='pursuing'&&d>1.55){
      p.x+=(dx/d)*z.speed*dt;p.z+=(dz/d)*z.speed*dt;z.group.rotation.y=Math.atan2(dx,dz);
      z.group.position.y=Math.sin(t*5+z.phase)*.045;
    }else if(d<=1.55){
      z.attack-=dt;if(z.attack<=0){z.attack=1.05;damage(z.type==='heavy'?17:10);}
    }
  }
  updateHUD();
}
function updatePickups(t){for(const p of pickups)if(p.active){p.mesh.rotation.y+=.012;p.mesh.position.y=.55+Math.sin(t*2+p.mesh.position.x)*.1;}}
function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
  if(gameStarted&&!paused&&!ended){
    updatePlayer(dt);updateZombies(dt,t);updatePickups(t);
    fireCooldown=Math.max(0,fireCooldown-dt);damageCooldown=Math.max(0,damageCooldown-dt);
    if(reloadTimer>0){reloadTimer-=dt;if(reloadTimer<=0){const n=Math.min(12-ammo,reserve);ammo+=n;reserve-=n;updateHUD();toast('RELOAD COMPLETE');}}
    const near=pickups.some(p=>p.active&&p.mesh.position.distanceTo(new THREE.Vector3(player.position.x,.5,player.position.z))<2.2);
    const nearRadio=objectiveDone&&player.position.length()<5;
    $('prompt').classList.toggle('hidden',!(near||nearRadio));
    $('prompt').textContent=near?'PRESS E TO COLLECT':'PRESS E TO EXTRACT';
    if(keys.KeyH&&medkits>0)heal();
  }else if(!gameStarted){camera.position.x=Math.sin(t*.08)*2;camera.lookAt(0,3,0);}
  renderer.render(scene,camera);
}
updateHUD();animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
