const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const W=960,H=600;
const keys={},touch={};
let game;
const rand=(a,b)=>a+Math.random()*(b-a);
function reset(){
  game={state:'play',time:0,shake:0,hasKey:false,won:false,heartCooldown:0,
    player:{x:480,y:300,r:15,hp:6,dir:'down',swing:0,inv:0,step:0},
    boss:{x:480,y:145,r:29,hp:8,active:false,dead:false,dir:1,shoot:1.2,hit:0},
    key:{x:480,y:470,taken:false},
    walls:[{x:0,y:0,w:960,h:60},{x:0,y:540,w:960,h:60},{x:0,y:0,w:60,h:600},{x:900,y:0,w:60,h:600}],
    pillars:[{x:210,y:210,r:28},{x:750,y:210,r:28},{x:210,y:390,r:28},{x:750,y:390,r:28}],
    projectiles:[],slashes:[],sparks:[]};
}
reset();
addEventListener('keydown',e=>{keys[e.key.toLower?e.key.toLowerCase():e.key]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' ','z','x'].includes(e.key.toLower()))e.prevent;e.prevent;if(game.state!=='play'&&(e.key===' '||e.key==='Enter'||e.key==='z'))reset();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
function held(k){return keys[k]||touch[k]}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();const r=canvas.getBoundingRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;if(y>520){touch[e.pointerId]={x,y};return} const p=game.player;if(y<p.y-45)touch.up=1;else if(y>p.y+45)touch.down=1;else if(x<p.x-45)touch.left=1;else if(x>p.x+45)touch.right=1;else touch.swing=1});
canvas.addEventListener('pointerup',()=>{Object.keys(touch).forEach(k=>delete touch[k])});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function circleRect(cx,cy,r,x,y,w,h){const nx=Math.max(x,Math.min(cx,x+w)),ny=Math.max(y,Math.min(cy,y+h));return (cx-nx)**2+(cy-ny)**2<r*r}
function blocked(p,nx,ny){for(const w of game.walls)if(circleRect(nx,ny,p.r,w.x,w.y,w.w,w.h))return true;for(const q of game.pillars)if(Math.hypot(nx-q.x,ny-q.y)<p.r+q.r)return true;return nx<p.r+60||nx>900-p.r||ny<p.r+60||ny>540-p.r}
function norm(a,b){const d=Math.hypot(a,b)||1;return [a/d,b/d]}
function hurtPlayer(){const p=game.player;if(p.inv<=0){p.hp--;p.inv=1.1;game.shake=10;if(p.hp<=0)game.state='lost'}}
function update(dt){
  if(game.state!=='play')return;
  game.time+=dt;game.shake=Math.max(0,game.shake-dt*30);game.heartCooldown-=dt;
  const p=game.player;p.inv=Math.max(0,p.inv-dt);p.swing=Math.max(0,p.swing-dt);
  let dx=(held('d')||held('arrowright')||held('right')?1:0)-(held('a')||held('arrowleft')||held('left')?1:0);
  let dy=(held('s')||held('arrowdown')||held('down')?1:0)-(held('w')||held('arrowup')||held('up')?1:0);
  if(dx||dy){const [nx,ny]=norm(dx,dy);const sp=170*p.inv>0?0.9:1;p.step+=dt*10;if(!blocked(p,p.x+nx*sp*dt,p.y))p.x+=nx*sp*dt;if(!blocked(p,p.x,p.y+ny*sp*dt))p.y+=ny*sp*dt;if(Math.abs(nx)>Math.abs(ny))p.dir=nx>0?'right':'left';else p.dir=ny>0?'down':'up'}
  if((held(' ')||held('z')||held('x')||held('swing'))&&p.swing<=0){p.swing=.22;game.slashes.push({x:p.x,y:p.y,dir:p.dir,t:.18,hit:false});touch.swing=false}
  for(const s of game.slashes){s.t-=dt;if(!s.hit){let sx=p.x+(p.dir==='right'?45:p.dir==='left'?-45:0),sy=p.y+(p.dir==='down'?45:p.dir==='up'?-45:0);const b=game.boss;if(!b.dead&&b.active&&Math.hypot(sx-b.x,sy-b.y)<b.r+35){b.hp--;b.hit=.15;s.hit=true;game.shake=7;for(let i=0;i<8;i++)game.sparks.push({x:b.x,y:b.y,vx:rand(-120,120),vy:rand(-120,120),t:.5});if(b.hp<=0){b.dead=true;game.won=true;game.state='won'}}}}
  game.slashes=game.slashes.filter(s=>s.t>0);
  for(const sp of game.sparks){sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;sp.t-=dt}game.sparks=game.sparks.filter(s=>s.t>0);
  if(!game.key.taken&&Math.hypot(p.x-game.key.x,p.y-game.key.y)<30){game.key.taken=true;game.hasKey=true;game.boss.active=true}
  const b=game.boss;b.hit=Math.max(0,b.hit-dt);
  if(b.active&&!b.dead){const dxp=p.x-b.x,dyp=p.y-b.y,d=Math.hypot(dxp,dyp)||1;if(d>270)b.x+=dxp/d*55*dt,b.y+=dyp/d*55*dt;else if(d<210)b.x-=dxp/d*45*dt,b.y-=dyp/d*45*dt;b.shoot-=dt;if(b.shoot<=0){b.shoot=Math.max(.55,1.15-b.hp*.04);for(let i=0;i<3;i++){const ang=Math.atan2(dyp,dxp)+(i-1)*.32;game.projectiles.push({x:b.x,y:b.y,vx:Math.cos(ang)*150,vy:Math.sin(ang)*150,r:7,t:4})}}}
  for(const q of game.projectiles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.t-=dt;if(Math.hypot(q.x-p.x,q.y-p.y)<q.r+p.r) {q.t=0;hurtPlayer()} for(const w of game.walls)if(circleRect(q.x,q.y,q.r,w.x,w.y,w.w,w.h)){q.t=0} for(const pp of game.pillars)if(Math.hypot(q.x-pp.x,q.y-pp.y)<q.r+pp.r){q.t=0}}game.projectiles=game.projectiles.filter(q=>q.t>0);
}
function pixelRect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function heart(x,y,on){pixelRect(x+3,y+2,4,3,on?'#b52b35':'#4b3034');pixelRect(x+9,y+2,4,3,on?'#b52b35':'#4b3034');ctx.fillStyle=on?'#e44d5c':'#4b3034';ctx.beginPath();ctx.moveTo(x,y+5);ctx.lineTo(x+16,y+5);ctx.lineTo(x+8,y+16);ctx.fill()}
function draw(){ctx.save();if(game.shake)ctx.translate(rand(-game.shake,game.shake),rand(-game.shake,game.shake));
  ctx.fillStyle='#181d20';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#252f31';ctx.fillRect(60,60,840,480);
  ctx.strokeStyle='#3a4846';ctx.lineWidth=2;for(let x=60;x<900;x+=40){ctx.beginPath();ctx.moveTo(x,60);ctx.lineTo(x,540);ctx.stroke()}for(let y=60;y<540;y+=40){ctx.beginPath();ctx.moveTo(60,y);ctx.lineTo(900,y);ctx.stroke()}
  pixelRect(0,0,960,60,'#5a5a46');pixelRect(0,540,960,60,'#4a4a3a');pixelRect(0,0,60,600,'#555644');pixelRect(900,0,60,600,'#555644');
  ctx.fillStyle='#6f7158';for(let x=0;x<960;x+=40)ctx.fillRect(x,52+(x%80?4:0),32,8);for(let y=64;y<540;y+=40)ctx.fillRect(52,y,8,32);for(let x=900;x<960;x+=40)ctx.fillRect(x,64+(x%80?4:0),32,8);
  for(const pp of game.pillars){ctx.fillStyle='#171b1c';ctx.beginPath();ctx.arc(pp.x+4,pp.y+7,pp.r,0,7);ctx.fill();ctx.fillStyle='#77705a';ctx.beginPath();ctx.arc(pp.x,pp.y,pp.r,0,7);ctx.fill();ctx.fillStyle='#aaa17c';ctx.beginPath();ctx.arc(pp.x-6,pp.y-8,pp.r*.58,0,7);ctx.fill();ctx.fillStyle='#686650';ctx.fillRect(pp.x-15,pp.y+9,30,12)}
  if(!game.key.taken){const k=game.key;ctx.save();ctx.translate(k.x,k.y+Math.sin(game.time*4)*3);ctx.fillStyle='#d9bd43';ctx.beginPath();ctx.arc(-7,0,8,0,7);ctx.fill();ctx.fillStyle='#302b20';ctx.beginPath();ctx.arc(-7,0,3,0,7);ctx.fill();pixelRect(-1,-3,18,6,'#d9bd43');pixelRect(10,-3,5,12,'#d9bd43');ctx.restore()}
  for(const sp of game.sparks){ctx.globalAlpha=Math.max(0,sp.t/.5);pixelRect(sp.x-3,sp.y-3,6,6,'#ffdf72')}ctx.globalAlpha=1;
  const b=game.boss;if(!b.dead){ctx.fillStyle=b.hit?'#f1d2b0':'#8c2d38';ctx.beginPath();ctx.ellipse(b.x,b.y,b.r,b.r*.82,0,0,7);ctx.fill();ctx.fillStyle='#b94a50';ctx.beginPath();ctx.ellipse(b.x,b.y-8,b.r*.75,b.r*.55,0,0,7);ctx.fill();ctx.fillStyle='#301419';ctx.fillRect(b.x-18,b.y-11,8,7);ctx.fillRect(b.x+10,b.y-11,8,7);ctx.fillStyle='#f1cf76';ctx.fillRect(b.x-15,b.y-9,3,3);ctx.fillRect(b.x+12,b.y-9,3,3);ctx.fillStyle='#5b181f';ctx.fillRect(b.x-12,b.y+8,24,8)}
  for(const q of game.projectiles){ctx.fillStyle='#1a1218';ctx.beginPath();ctx.arc(q.x,q.y,q.r+3,0,7);ctx.fill();ctx.fillStyle='#ef5b43';ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,7);ctx.fill();ctx.fillStyle='#ffd45b';ctx.beginPath();ctx.arc(q.x-2,q.y-2,3,0,7);ctx.fill()}
  const p=game.player;if(p.inv<=0||Math.floor(p.inv*12)%2===0){ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#263b5c';ctx.fillRect(-13,-7,26,18);ctx.fillStyle='#d6b68b';ctx.fillRect(-10,-15,20,13);ctx.fillStyle='#9e4b35';ctx.fillRect(-11,-19,22,7);ctx.fillStyle='#dce4bd';ctx.fillRect(-5,-5,10,13);ctx.fillStyle='#2c2b22';ctx.fillRect(-12,10,8,6);ctx.fillRect(4,10,8,6);ctx.fillStyle='#1a1a18';ctx.fillRect(p.dir==='left'||p.dir==='right'? (p.dir==='left'?-16:12):-5,p.dir==='down'?14:-8,p.dir==='left'||p.dir==='right'?4:10,p.dir==='down'?4:10);ctx.restore()}
  for(const s of game.slashes){ctx.save();ctx.globalAlpha=Math.min(1,s.t/.18);ctx.translate(p.x,p.y);ctx.rotate(s.dir==='right'?0:s.dir==='down'?Math.PI/2:s.dir==='left'?Math.PI:-Math.PI/2);ctx.strokeStyle='#fff7b0';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,38,-.7,.7);ctx.stroke();ctx.restore()}
  ctx.restore();
  pixelRect(24,20,912,40,'rgba(10,12,12,.72)');for(let i=0;i<6;i++)heart(40+i*18,32,i<p.hp);
  ctx.fillStyle='#f4edca';ctx.font='bold 18px Georgia';ctx.fillText(game.hasKey?'KEY 1':'FIND THE KEY',730,47);
  if(game.boss.active&&!game.boss.dead){ctx.fillStyle='#21191b';ctx.fillRect(365,562,230,20);ctx.fillStyle='#b94a50';ctx.fillRect(369,566,222*(game.boss.hp/8),12)}
  if(game.state==='won'||game.state==='lost'){ctx.fillStyle='rgba(10,12,14,.78)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#f4edca';ctx.font='bold 72px Georgia';ctx.fillText(game.state==='won'?'DUNGEON CLEARED':'YOU FELL',480,270);ctx.font='22px Georgia';ctx.fillStyle='#d9ca9a';ctx.fillText(game.state==='won'?'The guardian is defeated.':'The dungeon claims another hero.',480,320);ctx.fillStyle='#f4edca';ctx.font='bold 26px Georgia';ctx.fillText('PRESS Z / ENTER / SPACE',480,390);ctx.textAlign='left'}
}
function loop(t){if(!loop.last)loop.last=t;const dt=Math.min(.033,(t-loop.last)/1000);loop.last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
