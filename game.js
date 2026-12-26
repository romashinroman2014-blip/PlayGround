import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js';
const $=s=>document.querySelector(s),hud={count:$('#itemCount'),coins:$('#coins'),quest:$('#questText'),notice:$('#notice')};
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc1bb);scene.fog=new THREE.Fog(0x9bc1bb,24,82);
let gameHour=6,shopOpen=false,weaponLevel=0,armorLevel=0,shopCooldown=0;
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f4ef,0x506c45,2.1));const sun=new THREE.DirectionalLight(0xfff1b8,2.4);sun.position.set(-25,35,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=sun.shadow.camera.bottom=-45;sun.shadow.camera.right=sun.shadow.camera.top=45;scene.add(sun);
const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.82});
const ground=new THREE.Mesh(new THREE.CircleGeometry(75,64),mat(0x668f4e));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
// Roads and pathways
for(let i=-3;i<=3;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(5,.05,150),mat(0xb4a16d));r.position.set(i*18,0.02,0);r.receiveShadow=true;scene.add(r)}
for(let i=-3;i<=3;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(150,.04,4),mat(0xb4a16d));r.position.set(0,.03,i*18);r.receiveShadow=true;scene.add(r)}
// Props
const items=[],trees=[];
function cylinder(r,h,c,x,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.05,h,8),mat(c));m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m}
function addTree(x,z,s=1){cylinder(.38*s,2.2*s,0x5a3c25,x,z);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.8*s,4*s,7),mat(0x3d7545));crown.position.set(x,3.7*s,z);crown.castShadow=true;scene.add(crown);trees.push(crown)}
[[-18,-18],[18,-18],[-36,10],[36,12],[-20,28],[22,32],[-48,-28],[48,-32],[-58,20],[58,24],[-5,-40],[8,42]].forEach(p=>addTree(p[0],p[1],.8+Math.random()*.45));
// cottage
function addHouse(){const x=-34,z=-29;const base=new THREE.Mesh(new THREE.BoxGeometry(12,6,10),mat(0xb89d72));base.position.set(x,3,z);base.castShadow=true;scene.add(base);const roof=new THREE.Mesh(new THREE.ConeGeometry(9,5,4),mat(0x704a36));roof.position.set(x,8,z);roof.rotation.y=Math.PI/4;roof.scale.z=.75;roof.castShadow=true;scene.add(roof);const door=new THREE.Mesh(new THREE.BoxGeometry(2.5,4,.15),mat(0x55362a));door.position.set(x,2,z+5.05);scene.add(door);const sign=new THREE.Mesh(new THREE.BoxGeometry(3,.8,.12),mat(0xe1c173));sign.position.set(x+5,5.4,z+5.2);scene.add(sign)}addHouse();
// pond
const pond=new THREE.Mesh(new THREE.CylinderGeometry(9,10,.45,32),mat(0x5e9a9a));pond.position.set(38,.08,-7);pond.receiveShadow=true;scene.add(pond);
// stones and flowers
for(let i=0;i<35;i++){const a=Math.random()*Math.PI*2,d=12+Math.random()*52,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.hypot(x-38,z+7)<11||Math.hypot(x+34,z+29)<13)continue;const flower=new THREE.Mesh(new THREE.SphereGeometry(.12,5,5),mat(i%3?0xf2d84c:0xdd6a78));flower.position.set(x,.18,z);scene.add(flower)}
// Item type: compass shards
const shardPositions=[[0,-10],[25,23],[-18,32]];
shardPositions.forEach((p,i)=>{const g=new THREE.Group();const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.75,0),new THREE.MeshStandardMaterial({color:i===0?0xffd75a:i===1?0x74d7dc:0xf0a45d,emissive:0x553300,roughness:.35,metalness:.3}));gem.castShadow=true;g.add(gem);const ring=new THREE.Mesh(new THREE.TorusGeometry(.95,.08,8,24),mat(0xddd7a3));ring.rotation.x=Math.PI/2;g.add(ring);g.position.set(p[0],1.5,p[1]);g.userData.item=true;scene.add(g);items.push(g)});
// shrine / objective
const shrine=new THREE.Mesh(new THREE.CylinderGeometry(3,4,2.2,8),mat(0xaaa68c));shrine.position.set(-12,.1,44);shrine.castShadow=true;scene.add(shrine);const shrineGem=new THREE.Mesh(new THREE.OctahedronGeometry(1.2),new THREE.MeshStandardMaterial({color:0xbfd9cf,emissive:0x18372f}));shrineGem.position.set(-12,3,44);scene.add(shrineGem);
// detailed human explorer
const player=new THREE.Group();
const bootsMat=mat(0x3b3028),skinMat=mat(0xd7a47a),shirtMat=mat(0x315c52),trousersMat=mat(0x6a4b32),hairMat=mat(0x3a2418);
function addPlayerPart(geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;player.add(m);return m}
const torso=addPlayerPart(new THREE.CapsuleGeometry(.48,1.05,5,8),shirtMat,0,1.48,0);
addPlayerPart(new THREE.SphereGeometry(.43,12,8),skinMat,0,2.58,0);
addPlayerPart(new THREE.SphereGeometry(.45,12,6),hairMat,0,2.82,-.02).scale.set(1,0.45,1);
addPlayerPart(new THREE.CylinderGeometry(.7,.7,.12,14),mat(0xb57c42),0,2.9,0);
addPlayerPart(new THREE.BoxGeometry(.2,.25,.12),hairMat,-.48,2.45,0);
addPlayerPart(new THREE.BoxGeometry(.2,.25,.12),hairMat,.48,2.45,0);
addPlayerPart(new THREE.CapsuleGeometry(.13,.72,4,6),shirtMat,-.68,1.58,0);
addPlayerPart(new THREE.CapsuleGeometry(.13,.72,4,6),shirtMat,.68,1.58,0);
addPlayerPart(new THREE.CapsuleGeometry(.16,.82,4,6),trousersMat,-.28,.55,0);
addPlayerPart(new THREE.CapsuleGeometry(.16,.82,4,6),trousersMat,.28,.55,0);
addPlayerPart(new THREE.BoxGeometry(.38,.18,.55),bootsMat,-.28,.12,.1);
addPlayerPart(new THREE.BoxGeometry(.38,.18,.55),bootsMat,.28,.12,.1);
addPlayerPart(new THREE.BoxGeometry(.82,.75,.32),mat(0x9a633a),0,1.55,-.5);
// sword and shield
const sword=new THREE.Group();const blade=new THREE.Mesh(new THREE.BoxGeometry(.09,1.45,.05),new THREE.MeshStandardMaterial({color:0xdde3df,metalness:.8,roughness:.22}));blade.position.y=.55;blade.castShadow=true;sword.add(blade);const guard=new THREE.Mesh(new THREE.BoxGeometry(.55,.09,.09),mat(0xb6a64c));guard.position.y=-.12;sword.add(guard);sword.position.set(.78,1.3,.05);sword.rotation.z=-.12;player.add(sword);
const shield=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.12,10),mat(0x7e342e));shield.rotation.x=Math.PI/2;shield.position.set(-.78,1.45,.28);shield.castShadow=true;player.add(shield);
scene.add(player);player.position.set(0,0,0);
// arena boss: The Thorn King
const boss=new THREE.Group();
const bossSkin=mat(0x4b6335),bossArmor=mat(0x252d22),bossGlow=new THREE.MeshStandardMaterial({color:0xa9d65b,emissive:0x55751c,roughness:.55});
function addBossPart(geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;boss.add(m);return m}
addBossPart(new THREE.CapsuleGeometry(1.05,1.7,6,10),bossArmor,0,2.15,0);
addBossPart(new THREE.SphereGeometry(.95,12,8),bossSkin,0,4.05,0);
for(let i=0;i<7;i++){const horn=new THREE.Mesh(new THREE.ConeGeometry(.18,.9,5),mat(0x9b9b72));const a=i/7*Math.PI*2;horn.position.set(Math.cos(a)*.78,4.45,Math.sin(a)*.78);horn.rotation.z=Math.cos(a)*.75;horn.rotation.x=-Math.sin(a)*.75;horn.castShadow=true;boss.add(horn)}
addBossPart(new THREE.CapsuleGeometry(.28,1.7,5,8),bossSkin,-1.35,2.3,0).rotation.z=.18;
addBossPart(new THREE.CapsuleGeometry(.28,1.7,5,8),bossSkin,1.35,2.3,0).rotation.z=-.18;
addBossPart(new THREE.BoxGeometry(1.7,.28,.28),bossGlow,-1.95,1.15,.25).rotation.z=.2;
addBossPart(new THREE.BoxGeometry(1.7,.28,.28),bossGlow,1.95,1.15,.25).rotation.z=-.2;
addBossPart(new THREE.BoxGeometry(.55,.25,.7),bossSkin,-.5,.45,.15);
addBossPart(new THREE.BoxGeometry(.55,.25,.7),bossSkin,.5,.45,.15);
const bossCrown=addBossPart(new THREE.TorusGeometry(.95,.13,8,16),bossGlow,0,4.72,0);bossCrown.rotation.x=Math.PI/2;
boss.position.set(-12,0,-48);boss.rotation.y=Math.PI;scene.add(boss);
let bossHealth=5,bossDefeated=false,bossAttackCooldown=0,swingTimer=0;
const arena=new THREE.Mesh(new THREE.CylinderGeometry(10,10,.12,32),mat(0x5d4c3a));arena.position.set(-12,.06,-48);arena.receiveShadow=true;scene.add(arena);
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const pillar=new THREE.Mesh(new THREE.BoxGeometry(.8,2.4,.8),mat(i%2?0x7d7658:0x4d5d43));pillar.position.set(-12+Math.cos(a)*10,1.2,-48+Math.sin(a)*10);pillar.castShadow=true;scene.add(pillar)}
const bossHud=document.createElement('div');bossHud.id='bossHud';bossHud.style.cssText='position:absolute;left:50%;bottom:86px;transform:translateX(-50%);width:min(300px,60vw);text-align:center;opacity:0;transition:.25s';bossHud.innerHTML='<b style="text-shadow:0 2px 3px #000">THE THORN KING</b><div id="bossBarWrap" style="height:12px;margin-top:6px;border:2px solid rgba(255,255,255,.7);border-radius:8px;background:rgba(20,20,20,.7);overflow:hidden"><div id="bossBar" style="height:100%;width:100%;background:#a6d45a"></div></div>';document.querySelector('#hud').appendChild(bossHud);
const keys={},touchMove={x:0,y:0};
let coins=0,collected=0,angle=Math.PI,yaw=0,last=performance.now(),noticeTimer,completed=false;
const shopEl=$('#shop'),shopBtn=$('#shopBtn');
function toggleShop(){shopOpen=!shopOpen;shopEl.classList.toggle('show',shopOpen)}
shopBtn.addEventListener('pointerdown',e=>{e.preventDefault();toggleShop()});
document.querySelectorAll('.shopItem button').forEach(button=>button.addEventListener('click',()=>{const price=+button.dataset.price;if(coins<price){notice('Not enough coins');return}coins-=price;hud.coins.textContent=coins;if(button.dataset.upgrade==='weapon'||button.dataset.upgrade==='silver'){weaponLevel=button.dataset.upgrade==='silver'?2:1;sword.children[0].material.color.setHex(weaponLevel===2?0xbdd6ed:0x9ab0bd);sword.children[0].scale.setScalar(weaponLevel===2?1.25:1.1);notice(`${button.dataset.name} equipped`)}else{armorLevel=1;[torso,player.getObjectByName('armor')].filter(Boolean).forEach(m=>m.material?.color?.setHex(0x6c7f63));if(!player.getObjectByName('chestArmor')){const armor=new THREE.Mesh(new THREE.BoxGeometry(1.05,.8,.16),mat(0x6c7f63));armor.name='chestArmor';armor.position.set(0,1.55,.48);armor.castShadow=true;player.add(armor)}notice('Leather armor equipped')}button.disabled=true;button.textContent='OWNED'}));
function notice(t){hud.notice.textContent=t;hud.notice.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>hud.notice.classList.remove('show'),1800)}
function interact(){
  if(completed||shopOpen)return;
  let target=null,near=99;
  items.forEach((it,i)=>{if(it.visible){const d=player.position.distanceTo(it.position);if(d<2.6&&d<near){near=d;target=i}}});
  if(target!==null){
    items[target].visible=false;collected++;coins+=25;
    hud.count.textContent=`${collected} / 3 ITEMS`;hud.coins.textContent=coins;
    if(collected===3){hud.quest.textContent='Defeat the Thorn King at the northern arena';notice('All shards found — face the Thorn King')}
    else notice('Compass shard recovered');
  }else if(collected===3&&!bossDefeated&&player.position.distanceTo(boss.position)<3.2){
    bossHealth-=weaponLevel===2?2:weaponLevel===1?1.5:1;swingTimer=.35;
    document.querySelector('#bossBar').style.width=`${Math.max(0,bossHealth/5*100)}%`;
    if(bossHealth<=0){
      bossDefeated=true;coins+=150;hud.coins.textContent=coins;boss.visible=false;bossHud.style.opacity='0';
      hud.quest.textContent='Return the shards to the hill shrine';notice('Thorn King defeated — restore the shrine');
    }else notice(`Boss hit — ${bossHealth} strikes remain`);
  }else if(bossDefeated&&player.position.distanceTo(new THREE.Vector3(-12,0,44))<6){
    completed=true;coins+=100;hud.coins.textContent=coins;
    hud.quest.textContent='The frontier is restored';notice('SHRINE RESTORED — Frontier complete');
    shrineGem.scale.setScalar(1.8);shrineGem.material.emissive.setHex(0xffd75a);
    document.querySelector('#completion').classList.add('show');
  }else if(collected===3&&!bossDefeated&&player.position.distanceTo(boss.position)<14){
    notice('Press INTERACT or E to strike the boss');
  }
}
const action=$('#action');action.addEventListener('pointerdown',e=>{e.preventDefault();interact()});
document.querySelector('#restart').addEventListener('click',()=>location.reload());
// Unified controls
const attackBtn=$('#attack');
function attack(){if(shopOpen)return;if(completed)return;interact()}
attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();attack()});
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k.startsWith('arrow')||k===' ')e.preventDefault();
  keys[k]=true;
  if(e.repeat)return;
  if(k==='b')toggleShop();
  else if(k==='f'||k==='x')attack();
  else if(k==='e'||k===' ')interact();
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{Object.keys(keys).forEach(k=>keys[k]=false)});
// desktop pointer look
let dragging=false,lastX=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){dragging=true;lastX=e.clientX}});addEventListener('pointerup',()=>dragging=false);addEventListener('pointercancel',()=>dragging=false);addEventListener('pointermove',e=>{if(dragging){yaw-= (e.clientX-lastX)*.004;lastX=e.clientX}});
// mobile stick
const stick=$('#stick'),knob=$('#knob');let activeStick=null;stick.addEventListener('pointerdown',e=>{activeStick=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e)});stick.addEventListener('pointermove',e=>{if(e.pointerId===activeStick)moveStick(e)});function endStick(e){if(e.pointerId===activeStick){activeStick=null;touchMove.x=touchMove.y=0;knob.style.transform='translate(0,0)'}}stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
function moveStick(e){const r=stick.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2),l=Math.hypot(x,y)||1,d=Math.min(24,l);touchMove.x=x/l*touchMoveStrength(d/l);touchMove.y=y/l*touchMoveStrength(d/l);knob.style.transform=`translate(${touchMove.x*24}px,${touchMove.y*24}px)`}function touchMoveStrength(v){return v}
// camera touch look
let lookTouch=null,lastLookX=0,lastLookY=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){lookTouch=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);e.preventDefault()}});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId===lookTouch){yaw-= (e.clientX-lastLookX)*.004;lastLookX=e.clientX;lastLookY=e.clientY;e.preventDefault()}},{passive:false});renderer.domElement.addEventListener('pointerup',e=>{if(e.pointerId===lookTouch)lookTouch=null});renderer.domElement.addEventListener('pointercancel',e=>{if(e.pointerId===lookTouch)lookTouch=null});
function animate(now){const dt=Math.min(.033,(now-last)/1000);last=now;
  if(!shopOpen){gameHour=(gameHour+dt*.012)%24}
  const sunAngle=(gameHour-6)/24*Math.PI*2,sunHeight=Math.sin(sunAngle),dayMix=Math.max(0,Math.min(1,(sunHeight+0.18)/.75));
  scene.background.setRGB(.18+dayMix*.42,.25+dayMix*.49,.36+dayMix*.36);scene.fog.color.copy(scene.background);
  sun.intensity=.15+dayMix*2.25;sun.position.set(Math.cos(sunAngle)*40,sunHeight*35+10,18);
  const hh=Math.floor(gameHour),mm=Math.floor((gameHour-hh)*60);$('#timeLabel').textContent=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
  $('#periodLabel').textContent=gameHour<5?'NIGHT':gameHour<8?'DAWN':gameHour<17?'DAY':gameHour<20?'DUSK':'NIGHT';
  let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+touchMove.x,my=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-touchMove.y;
  const len=Math.hypot(mx,my);if(len>.08){mx/=len;my/=len;const sp=7.2;const dx=mx*Math.cos(yaw)-my*Math.sin(yaw),dz=mx*Math.sin(yaw)-my*Math.cos(yaw);player.position.x+=dx*sp*dt;player.position.z+=dz*sp*dt;player.position.x=Math.max(-64,Math.min(64,player.position.x));player.position.z=Math.max(-64,Math.min(64,player.position.z));player.rotation.y=Math.atan2(dx,dz)}
  items.forEach((it,i)=>{if(it.visible){it.rotation.y+=dt*.8;it.position.y=1.5+Math.sin(now*.003+i)*.22}});shrineGem.rotation.y+=dt*.5;
  if(swingTimer>0){swingTimer-=dt;sword.rotation.z=-1.15+swingTimer*2.2}else sword.rotation.z=-.12;
  if(collected===3&&!bossDefeated){
    const bossDistance=player.position.distanceTo(boss.position);
    bossHud.style.opacity=bossDistance<15?'1':'0';
    if(bossDistance<12){
      const dir=boss.position.clone().sub(player.position).setY(0).normalize();boss.rotation.y=Math.atan2(dir.x,dir.z);
      if(bossDistance>3.1){boss.position.addScaledVector(dir,dt*.9)}
      bossAttackCooldown-=dt;
      if(bossDistance<2.8&&bossAttackCooldown<=0){bossAttackCooldown=2.2;notice('The Thorn King attacks! Keep moving')}
      bossCrown.rotation.z+=dt*.8;
    }
  }
  const targetYaw=yaw;const dist=10;const cp=new THREE.Vector3(player.position.x+Math.sin(targetYaw)*dist,7.5,player.position.z+Math.cos(targetYaw)*dist);camera.position.lerp(cp,.08);camera.lookAt(player.position.x,1.5,player.position.z);angle+=dt*.05;renderer.render(scene,camera);requestAnimationFrame(animate)}requestAnimationFrame(animate);
