import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js';
const $=s=>document.querySelector(s),hud={count:$('#itemCount'),coins:$('#coins'),quest:$('#questText'),notice:$('#notice')};
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc1bb);scene.fog=new THREE.Fog(0x9bc1bb,24,82);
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
// character
const player=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.1,4,8),mat(0x315c52));body.position.y=1.35;body.castShadow=true;player.add(body);const pack=new THREE.Mesh(new THREE.BoxGeometry(.9,.8,.35),mat(0x9a633a));pack.position.set(0,1.35,-.52);player.add(pack);const head=new THREE.Mesh(new THREE.SphereGeometry(.48,12,8),mat(0xdcae7c));head.position.y=2.45;head.castShadow=true;player.add(head);const hat=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,.12,12),mat(0xb57c42));hat.position.y=2.82;player.add(hat);scene.add(player);player.position.set(0,0,0);
const keys={},touchMove={x:0,y:0};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let coins=0,collected=0,angle=Math.PI,yaw=0,last=performance.now(),noticeTimer,completed=false;
function notice(t){hud.notice.textContent=t;hud.notice.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>hud.notice.classList.remove('show'),1800)}
function interact(){
  if(completed)return;
  let target=null,near=99;
  items.forEach((it,i)=>{if(it.visible){const d=player.position.distanceTo(it.position);if(d<2.6&&d<near){near=d;target=i}}});
  if(target!==null){
    items[target].visible=false;collected++;coins+=25;
    hud.count.textContent=`${collected} / 3 ITEMS`;hud.coins.textContent=coins;
    if(collected===3){hud.quest.textContent='Return the shards to the hill shrine';notice('All shards found — reach the hill shrine')}
    else notice('Compass shard recovered');
  }else if(collected===3&&player.position.distanceTo(new THREE.Vector3(-12,0,44))<6){
    completed=true;coins+=100;hud.coins.textContent=coins;
    hud.quest.textContent='The frontier is restored';notice('SHRINE RESTORED — Frontier complete');
    shrineGem.scale.setScalar(1.8);shrineGem.material.emissive.setHex(0xffd75a);
    document.querySelector('#completion').classList.add('show');
  }
}
const action=$('#action');action.addEventListener('pointerdown',e=>{e.preventDefault();interact()});
document.querySelector('#restart').addEventListener('click',()=>location.reload());
// desktop pointer look
let dragging=false,lastX=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){dragging=true;lastX=e.clientX}});addEventListener('pointerup',()=>dragging=false);addEventListener('pointermove',e=>{if(dragging){yaw-= (e.clientX-lastX)*.004;lastX=e.clientX}});addEventListener('keydown',e=>{if(e.key==='e'||e.key==='E'||e.key===' ')interact()});
// mobile stick
const stick=$('#stick'),knob=$('#knob');let activeStick=null;stick.addEventListener('pointerdown',e=>{activeStick=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e)});stick.addEventListener('pointermove',e=>{if(e.pointerId===activeStick)moveStick(e)});function endStick(e){if(e.pointerId===activeStick){activeStick=null;touchMove.x=touchMove.y=0;knob.style.transform='translate(0,0)'}}stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
function moveStick(e){const r=stick.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2),l=Math.hypot(x,y)||1,d=Math.min(24,l);touchMove.x=x/l*touchMoveStrength(d/l);touchMove.y=y/l*touchMoveStrength(d/l);knob.style.transform=`translate(${touchMove.x*24}px,${touchMove.y*24}px)`}function touchMoveStrength(v){return v}
// camera touch look
let lookTouch=null,lastLook=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){lookTouch=e.pointerId;lastLook=e.clientX}});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId===lookTouch){yaw-= (e.clientX-lastLook)*.004;lastLook=e.clientX}});renderer.domElement.addEventListener('pointerup',e=>{if(e.pointerId===lookTouch)lookTouch=null});
function animate(now){const dt=Math.min(.033,(now-last)/1000);last=now;let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+touchMove.x,my=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-touchMove.y;
  const len=Math.hypot(mx,my);if(len>.08){mx/=len;my/=len;const sp=7.2;const dx=mx*Math.cos(yaw)-my*Math.sin(yaw),dz=mx*Math.sin(yaw)+my*Math.cos(yaw);player.position.x+=dx*sp*dt;player.position.z+=dz*sp*dt;player.position.x=Math.max(-64,Math.min(64,player.position.x));player.position.z=Math.max(-64,Math.min(64,player.position.z));player.rotation.y=Math.atan2(dx,dz)}
  items.forEach((it,i)=>{if(it.visible){it.rotation.y+=dt*.8;it.position.y=1.5+Math.sin(now*.003+i)*.22}});shrineGem.rotation.y+=dt*.5;
  const targetYaw=yaw;const dist=10;const cp=new THREE.Vector3(player.position.x+Math.sin(targetYaw)*dist,7.5,player.position.z+Math.cos(targetYaw)*dist);camera.position.lerp(cp,.08);camera.lookAt(player.position.x,1.5,player.position.z);angle+=dt*.05;renderer.render(scene,camera);requestAnimationFrame(animate)}requestAnimationFrame(animate);
