// HOLLOWWICK — first-person survival horror. Light attracts it; darkness hides you.
import{MAPS}from'./maps.js';
import{wallTexture,drawScene,drawSprite,drawLantern}from'./raycast.js';
import{drawMonster,drawPickup,vignette}from'./render.js';
import{startAudio,setMuted,heartbeat,sting,pickup,doorSound,step}from'./audio.js';
const cv=document.getElementById('game'),c=cv.getContext('2d');
const shot=new URLSearchParams(location.search).get('shot');
let state='title',zone=0,hearts=3,oil=100,sanity=100,stamina=100,hasKey=false,lit=true,notes=0;
let msg='',msgT=0,trauma=0,time=0,paused=false,muted=false,stepT=0,hitT=0,best=+(localStorage.getItem('hollowwick-best')||0);
let p={x:1.5,y:1.5,angle:0},monster={x:8,y:5,state:'drift',tx:8,ty:5,timer:0,seen:0},items=[],tex=null;
const keys={};
function cellAt(map,x,y){const r=map.rows[Math.floor(y)];return r?r[Math.floor(x)]:'#'}
function solid(map,x,y){const ch=cellAt(map,x,y);return ch==='#'||ch==='D'}
function loadZone(i){zone=i;const map=MAPS[i];tex=wallTexture(map.wall);items=[];hasKey=false;
 map.rows.forEach((row,y)=>{[...row].forEach((ch,x)=>{
  if(ch==='P'){p.x=x+.5;p.y=y+.5;p.angle=0}
  if(x===8&&y===5&&ch!== '#')items.push({x:8.5,y:5.5,kind:['counter','valve','window','glass','bell'][i]});
  if(ch==='M'){monster.x=x+.5;monster.y=y+.5;monster.state='drift'}
  if(ch==='K')items.push({x:x+.5,y:y+.5,kind:'key'});
  if(ch==='O')items.push({x:x+.5,y:y+.5,kind:'oil'});
  if(ch==='N')items.push({x:x+.5,y:y+.5,kind:'note'});
  if(ch==='C')items.push({x:x+.5,y:y+.5,kind:'candle'});
  if(ch==='#'&&(x*7+y*13)%9===0){const d=[[1,0],[-1,0],[0,1],[0,-1]].find(([dx,dy])=>{const r=map.rows[y+dy];return r&&r[x+dx]&&r[x+dx]!=='#'});if(d)items.push({x:x+.5+d[0]*.5,y:y+.5+d[1]*.5,kind:'sconce'})}
  if(ch==='.'&&(x*11+y*17+i*5)%3===0)items.push({x:x+.5,y:y+.5,kind:[['shelf','table','chair','crate'],['barrel','crate','barrel','table'],['pew','pew','table','crate'],['plant','plant','table','crate'],['crate','barrel','table','crate']][i][(x+y)%4]});
 })});
 msg=map.sub;msgT=4}
function reset(){hearts=3;oil=100;sanity=100;stamina=100;notes=0;lit=true;paused=false;hitT=0;trauma=0;loadZone(0);state='play'}
addEventListener('keydown',e=>{if([' ','arrowup','arrowdown'].includes(e.key.toLowerCase()))e.preventDefault();
 keys[e.key.toLowerCase()]=true;startAudio();
 if(e.key.toLowerCase()==='f'&&state==='play'&&oil>0)lit=!lit;
 if(e.key.toLowerCase()==='p'&&state==='play')paused=!paused;
 if(e.key.toLowerCase()==='m'){muted=!muted;setMuted(muted)}
 if((e.key===' '||e.key==='Enter')&&state!=='play')reset()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('mousemove',e=>{if(state==='play'&&document.pointerLockElement)p.angle+=(e.movementX||0)*.0026});
cv.addEventListener('click',()=>{startAudio();if(state!=='play')reset();else cv.requestPointerLock&&cv.requestPointerLock()});
function moveEntity(e,dx,dy,map,r=.22){
 if(!solid(map,e.x+dx+Math.sign(dx)*r,e.y))e.x+=dx;
 if(!solid(map,e.x,e.y+dy+Math.sign(dy)*r))e.y+=dy;
}
const PROP_SOLID=['barrel','crate','table','plant','shelf','chair','pew','counter','valve','bell'];
function resolveProps(e,r,map,px,py){ // slide around furniture instead of freezing against it
 for(const it of items){if(!PROP_SOLID.includes(it.kind))continue;
  const dx=e.x-it.x,dy=e.y-it.y,d=Math.hypot(dx,dy);
  if(d<r){const nx=d>.001?dx/d:1,ny=d>.001?dy/d:0;
   e.x=it.x+nx*r;e.y=it.y+ny*r;
   if(solid(map,e.x,e.y)){e.x=px;e.y=py;return}}}}
function randomOpen(map){for(let i=0;i<40;i++){const x=1.5+Math.random()*13,y=1.5+Math.random()*8;
  if(!solid(map,x,y)&&!items.some(it=>PROP_SOLID.includes(it.kind)&&Math.hypot(x-it.x,y-it.y)<.6))return[x,y]}
 return[monster.x,monster.y]}
function los(map,x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1);
 for(let t=.06;t<.94;t+=.05/d){if(solid(map,x1+(x2-x1)*t,y1+(y2-y1)*t))return false}return true}
function update(dt){
 if(paused)return;time+=dt;if(msgT>0){msgT-=dt;if(msgT<=0)msg=''}
 if(state!=='play')return;
 const map=MAPS[zone];
 if(keys['arrowleft']||keys['q'])p.angle-=1.9*dt;
 if(keys['arrowright']||keys['e'])p.angle+=1.9*dt;
 const running=keys['shift']&&stamina>2,speed=running?3.1:2.0;
 stamina=Math.max(0,Math.min(100,stamina+(running?-26:15)*dt));
 let f=(keys['w']?1:0)-(keys['s']?1:0),s=(keys['d']?1:0)-(keys['a']?1:0);
 if(f||s){const len=Math.hypot(f,s);f/=len;s/=len;
  const dx=(Math.cos(p.angle)*f-Math.sin(p.angle)*s)*speed*dt;
  const dy=(Math.sin(p.angle)*f+Math.cos(p.angle)*s)*speed*dt;
  const px=p.x,py=p.y;moveEntity(p,dx,dy,map);resolveProps(p,.42,map,px,py);
  stepT-=dt;if(stepT<=0){stepT=running?.27:.42;step(running)}}
 if(lit){oil-=dt*(running?2.5:1.9);if(oil<=0){oil=0;lit=false;msg='The lantern died. Find oil.';msgT=3}}
 // sanity: darkness and looking at it drain you; candle safe-zones restore (tension/release)
 const nearCandle=items.some(it=>it.kind==='candle'&&Math.hypot(p.x-it.x,p.y-it.y)<1.6);
 const md=Math.hypot(p.x-monster.x,p.y-monster.y);
 const looking=los(map,p.x,p.y,monster.x,monster.y)&&md<6&&Math.abs(((Math.atan2(monster.y-p.y,monster.x-p.x)-p.angle+Math.PI*3)%(Math.PI*2))-Math.PI)<.5;
 sanity=Math.max(0,Math.min(100,sanity+dt*(nearCandle?14:looking?-9:lit?-1.2:-4)));
 if(sanity<=0){hearts--;sanity=55;sting();trauma=1;msg='Your mind slipped. It heard.';msgT=3;monster.state='hunt';monster.tx=p.x;monster.ty=p.y;monster.seen=2.4;
  if(hearts<=0)state='dead'}
 // monster: drift / suspicion / hunt; light and noise attract, dousing hides
 const senses=(los(map,monster.x,monster.y,p.x,p.y)&&((lit&&md<(nearCandle?3.2:6.5))||md<1.4))||(running&&md<3.2);
 if(senses){monster.state='hunt';monster.tx=p.x;monster.ty=p.y;monster.seen=2.4}
 else if(monster.state==='hunt'){monster.seen-=dt;if(monster.seen<=0)monster.state='suspicion'}
 let ms=(monster.state==='hunt'?2.25:monster.state==='suspicion'?1.35:.65)*(1+zone*.07);
 if(monster.state==='drift'){monster.timer-=dt;
  if(monster.timer<=0){monster.timer=3+Math.random()*3;
   [monster.tx,monster.ty]=randomOpen(map)}}
 // BFS pathfinding so the monster routes around walls
 let wx=monster.tx,wy=monster.ty;
 {const sx=Math.floor(monster.x),sy=Math.floor(monster.y),gx=Math.floor(monster.tx),gy=Math.floor(monster.ty);
  const key=(x,y)=>y*32+x,prev=new Map([[key(sx,sy),null]]),q=[[sx,sy]];
  while(q.length){const[x,y]=q.shift();if(x===gx&&y===gy)break;
   for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;
    if(prev.has(key(nx,ny))||solid(map,nx+.5,ny+.5))continue;
    if(!(nx===gx&&ny===gy)&&items.some(it=>PROP_SOLID.includes(it.kind)&&Math.floor(it.x)===nx&&Math.floor(it.y)===ny))continue;
    prev.set(key(nx,ny),[x,y]);q.push([nx,ny])}}
  if(prev.has(key(gx,gy))){let cur=[gx,gy];
   while(prev.get(key(cur[0],cur[1]))&&!(prev.get(key(cur[0],cur[1]))[0]===sx&&prev.get(key(cur[0],cur[1]))[1]===sy))cur=prev.get(key(cur[0],cur[1]));
   wx=cur[0]+.5;wy=cur[1]+.5}}
 const mdx=wx-monster.x,mdy=wy-monster.y,mdl=Math.hypot(mdx,mdy);
 if(mdl>.15){const mx=monster.x,my=monster.y;moveEntity(monster,mdx/mdl*ms*dt,mdy/mdl*ms*dt,map,.3);
   resolveProps(monster,.47,map,mx,my)}
 else if(monster.state==='suspicion')monster.state='drift';
 heartbeat(Math.max(0,1-md/8),dt);
 hitT=Math.max(0,hitT-dt);
 if(md<.62&&hitT<=0){hearts--;hitT=1.5;sting();trauma=1;monster.state='drift';
  [monster.tx,monster.ty]=randomOpen(map);monster.timer=4;
  if(hearts<=0)state='dead';else{msg='It took a heart of wick. Run.';msgT=3}}
 for(const it of items){if(!it.taken&&['key','oil','note'].includes(it.kind)&&!(it.kind==='oil'&&oil>92)&&Math.hypot(p.x-it.x,p.y-it.y)<.62){
  it.taken=true;pickup();
  if(it.kind==='oil'){oil=Math.min(100,oil+55);lit=true;msg='Oil. The flame stands up again.'}
  else if(it.kind==='note'){notes++;msg=['Note: "It counts the flames. Do not be the brightest."','Note: "Oil in the cellar. Keys where the dead prayed."','Note: "Douse the lantern and it forgets your shape."','Note: "The bell rope is the way out. Do not ring it."'][notes-1]||'A note, too faded to read.'}
  else{hasKey=true;items.forEach(i=>{if(i.kind==='key')i.taken=true});msg='Bell weight held. To the door, fast.'}
  msgT=3.4}}
 // exit door cell
 const doorY=MAPS[zone].rows.length-1;
 if(hasKey&&Math.hypot(p.x-7.5,p.y-(doorY-.4))<.9){doorSound();
  if(zone>=MAPS.length-1){state='escape';best=Math.max(best,hearts);localStorage.setItem('hollowwick-best',best)}
  else loadZone(zone+1)}
 trauma=Math.max(0,trauma-dt*1.4);
}
function drawProp(c,x,y,size,kind){
 const w=size*.52,h=size*.62;c.save();c.translate(x,y);
 c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,0,w*.55,w*.14,0,0,7);c.fill();
 if(kind==='barrel'){c.fillStyle='#46311d';c.beginPath();c.moveTo(-w*.26,0);c.quadraticCurveTo(-w*.36,-h*.4,-w*.26,-h*.78);c.lineTo(w*.26,-h*.78);c.quadraticCurveTo(w*.36,-h*.4,w*.26,0);c.closePath();c.fill();
  c.fillStyle='#574026';c.beginPath();c.ellipse(0,-h*.78,w*.26,h*.07,0,0,7);c.fill();
  c.strokeStyle='rgba(20,12,6,.55)';c.lineWidth=3;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*w*.11,-h*.76);c.quadraticCurveTo(i*w*.15,-h*.4,i*w*.11,-2);c.stroke()}
  c.fillStyle='#22262e';c.fillRect(-w*.31,-h*.64,w*.62,5);c.fillRect(-w*.32,-h*.2,w*.64,5)}
 else if(kind==='crate'){c.fillStyle='#6a5133';c.fillRect(-w*.42,-h*.62,w*.84,h*.62);
  c.strokeStyle='#3d2c18';c.lineWidth=5;c.strokeRect(-w*.42,-h*.62,w*.84,h*.62);
  c.beginPath();c.moveTo(-w*.42,-h*.62);c.lineTo(w*.42,0);c.moveTo(w*.42,-h*.62);c.lineTo(-w*.42,0);c.stroke()}
 else if(kind==='table'||kind==='pew'){c.fillStyle='#4a3520';c.fillRect(-w*.55,-h*.42,w*1.1,h*.12);
  c.fillRect(-w*.5,-h*.3,w*.1,h*.3);c.fillRect(w*.4,-h*.3,w*.1,h*.3);
  if(kind==='pew'){c.fillStyle='#5a4028';c.fillRect(-w*.55,-h*.72,w*1.1,h*.14)}}
 else if(kind==='plant'){c.fillStyle='#3d2c18';c.fillRect(-w*.22,-h*.28,w*.44,h*.28);
  c.strokeStyle='#2e5a3a';c.lineWidth=6;c.lineCap='round';
  for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(0,-h*.26);c.quadraticCurveTo(i*w*.22,-h*.7,i*w*.3,-h*(.82-Math.abs(i)*.1));c.stroke()}}
 else if(kind==='shelf'){c.fillStyle='#3d2c18';c.fillRect(-w*.5,-h,w,h);
  const cols=['#4a2e2e','#2e3a4a','#4a4028','#2e4536','#3a2e4a'];
  for(let r=0;r<3;r++)for(let b=0;b<5;b++){c.fillStyle=cols[(r*5+b)%5];
   c.fillRect(-w*.44+b*w*.18,-h*.92+r*h*.3,w*.13,h*.24)}}
 else if(kind==='valve'){c.fillStyle='#2e3a3a';c.fillRect(-w*.7,-h*.62,w*1.4,h*.16);c.fillStyle='#3d4a4a';c.fillRect(-w*.7,-h*.62,w*1.4,h*.05);c.strokeStyle='#9c4336';c.lineWidth=10;c.beginPath();c.arc(0,-h*.55,w*.34,0,7);c.stroke();
  c.beginPath();c.moveTo(-w*.34,-h*.55);c.lineTo(w*.34,-h*.55);c.moveTo(0,-h*.89);c.lineTo(0,-h*.21);c.stroke();
  c.fillStyle='#2a2f38';c.fillRect(-w*.08,-h*.2,w*.16,h*.2)}
 else if(kind==='window'){c.fillStyle='rgba(150,175,225,.16)';c.beginPath();c.ellipse(0,-h*.02,w*.62,h*.07,0,0,7);c.fill(); // moonlight spill
  c.fillStyle='#1c1a26';c.beginPath();c.moveTo(-w*.4,-h*.16);c.lineTo(-w*.4,-h*.78);c.quadraticCurveTo(-w*.4,-h*1.16,0,-h*1.16);c.quadraticCurveTo(w*.4,-h*1.16,w*.4,-h*.78);c.lineTo(w*.4,-h*.16);c.closePath();c.fill();
  const wg=c.createLinearGradient(0,-h*1.16,0,-h*.16);wg.addColorStop(0,'rgba(190,210,240,.85)');wg.addColorStop(1,'rgba(90,110,160,.55)');
  c.fillStyle=wg;c.beginPath();c.moveTo(-w*.33,-h*.2);c.lineTo(-w*.33,-h*.78);c.quadraticCurveTo(-w*.33,-h*1.08,0,-h*1.08);c.quadraticCurveTo(w*.33,-h*1.08,w*.33,-h*.78);c.lineTo(w*.33,-h*.2);c.closePath();c.fill();
  c.fillStyle='#e8f0ff';c.beginPath();c.arc(w*.16,-h*.92,w*.09,0,7);c.fill(); // moon
  c.strokeStyle='#14121c';c.lineWidth=5;c.beginPath();c.moveTo(0,-h*1.08);c.lineTo(0,-h*.2);c.moveTo(-w*.33,-h*.62);c.lineTo(w*.33,-h*.62);c.moveTo(-w*.33,-h*.4);c.lineTo(w*.33,-h*.4);c.stroke();
  c.fillStyle='#2c2838';c.fillRect(-w*.46,-h*.18,w*.92,h*.05)} // sill
 else if(kind==='bell'){c.fillStyle='#a47848';c.beginPath();c.moveTo(-w*.34,0);c.quadraticCurveTo(-w*.3,-h*.8,0,-h*.95);c.quadraticCurveTo(w*.3,-h*.8,w*.34,0);c.closePath();c.fill();
  c.fillStyle='#7a5a30';c.fillRect(-w*.38,-h*.06,w*.76,h*.1);
  c.fillStyle='#3d2c18';c.beginPath();c.arc(0,h*.04,w*.09,0,7);c.fill()}
 else if(kind==='glass'){c.strokeStyle='rgba(170,220,190,.75)';c.lineWidth=5;
  for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*w*.24,0);c.lineTo(i*w*.24+w*.3,-h);c.stroke()}
  c.fillStyle='rgba(120,190,150,.18)';c.fillRect(-w*.55,-h,w*1.1,h)}
 else if(kind==='counter'){c.fillStyle='#4a3520';c.fillRect(-w*.6,-h*.5,w*1.2,h*.5);
  c.fillStyle='#6e4f30';c.fillRect(-w*.65,-h*.58,w*1.3,h*.12);
  c.fillStyle='#c9a24a';for(let i=0;i<4;i++)c.fillRect(-w*.45+i*w*.28,-h*.4,w*.16,h*.22)}
 else{ // chair: back slats, seat, legs
  c.fillStyle='#3d2c18';c.fillRect(-w*.3,-h*.95,w*.09,h*.95);c.fillRect(w*.21,-h*.95,w*.09,h*.95);
  c.fillStyle='#5a4028';c.fillRect(-w*.3,-h*.95,w*.6,h*.12);c.fillRect(-w*.3,-h*.72,w*.6,h*.1);
  c.fillStyle='#6e4f30';c.fillRect(-w*.38,-h*.48,w*.76,h*.12);
  c.fillStyle='#3d2c18';c.fillRect(-w*.34,-h*.36,w*.09,h*.36);c.fillRect(w*.25,-h*.36,w*.09,h*.36)}
 c.restore();
}
function bar(x,y,w,v,color,label){
 c.fillStyle='rgba(5,6,10,.66)';c.fillRect(x-8,y-20,w+16,42);
 c.fillStyle='#e8ddc4';c.font='700 13px Georgia,serif';c.textAlign='left';c.fillText(label,x,y-5);
 c.fillStyle='#141a24';c.fillRect(x,y,w,13);
 c.fillStyle=color;c.fillRect(x,y,w*Math.max(0,Math.min(100,v))/100,13);
 c.strokeStyle='rgba(255,227,176,.55)';c.lineWidth=1.5;c.strokeRect(x,y,w,13);
}
function draw(){
 const map=MAPS[zone];
 c.save();
 if(trauma>0){const s=trauma*trauma*16;c.translate(Math.sin(time*47)*s,Math.cos(time*39)*s)}
 const zbuf=drawScene(c,map,p,tex,lit,oil,time);
 const sprites=[...items.filter(i=>!i.taken),{x:monster.x,y:monster.y,kind:'monster'}]
  .sort((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)-Math.hypot(a.x-p.x,a.y-p.y));
 for(const sp of sprites){
  if(sp.kind==='monster')drawSprite(c,p,sp,zbuf,(x,y,size)=>{
   c.save();c.translate(x,y-size*.27);c.scale(size/230,size/230); // shroud hem + shadow land on the floor line y
   drawMonster(c,{x:0,y:0},time,Math.min(1,.9+size/900));c.restore()});
  else if(sp.kind==='candle')drawSprite(c,p,sp,zbuf,(x,y,size)=>{
   drawPickup(c,x,y-size*.28,'candle',time,Math.max(.5,Math.min(1.5,size/260)));
   const g=c.createRadialGradient(x,y-size*.3,4,x,y-size*.3,size*.7);
   g.addColorStop(0,'rgba(255,200,110,.4)');g.addColorStop(1,'rgba(255,200,110,0)');
   c.fillStyle=g;c.beginPath();c.arc(x,y-size*.3,size*.7,0,7);c.fill()});
  else if(sp.kind==='sconce')drawSprite(c,p,sp,zbuf,(x,y,size)=>{
   const g=c.createRadialGradient(x,y-size*.55,4,x,y-size*.55,size*.55);
   g.addColorStop(0,'rgba(255,190,100,.5)');g.addColorStop(1,'rgba(255,190,100,0)');
   c.fillStyle=g;c.beginPath();c.arc(x,y-size*.55,size*.55,0,7);c.fill();
   c.fillStyle='#ffb25a';c.beginPath();c.ellipse(x,y-size*.55,size*.035,size*.07,0,0,7);c.fill()});
  else if(['barrel','crate','table','plant','shelf','chair','pew','counter','valve','window','glass','bell'].includes(sp.kind))
   drawSprite(c,p,sp,zbuf,(x,y,size)=>drawProp(c,x,y,['counter','valve','window','glass','bell'].includes(sp.kind)?size*1.25:size,sp.kind));
  else drawSprite(c,p,sp,zbuf,(x,y,size)=>drawPickup(c,x,y-size*.3,sp.kind,time,Math.max(.45,Math.min(1.6,size/300))));
 }
 c.restore();
 if(state==='play')drawLantern(c,lit,time,Math.sin(time*7)*4);
 if(hitT>1.15){c.strokeStyle='rgba(230,220,200,.9)';c.lineWidth=10;c.lineCap='round';for(let i=0;i<3;i++){c.beginPath();c.moveTo(900+i*70,180);c.quadraticCurveTo(760+i*70,360,620+i*70,540);c.stroke()}}
 vignette(c,state==='dead'?1:hearts===1?.5:0);
 if(sanity<35&&state==='play'){c.fillStyle=`rgba(90,10,20,${.16+Math.sin(time*5)*.07})`;c.fillRect(0,0,1280,720)}
 if(state==='play'){
 // HUD
 c.textAlign='left';c.fillStyle='rgba(5,6,10,.9)';c.fillRect(24,22,372,92);
 c.strokeStyle='rgba(255,178,90,.4)';c.lineWidth=2;c.strokeRect(24,22,372,92);
 c.fillStyle='#ffe3b0';c.font='700 27px Georgia,serif';c.fillText('HOLLOWWICK',42,58);
 c.font='16px Georgia,serif';c.fillStyle='#c9b896';
 c.fillText(map.name+'  ·  NOTES '+notes+'/4',42,84);
 for(let i=0;i<3;i++){c.fillStyle=i<hearts?'#c23a3a':'#2a2f3a';c.beginPath();
  const x=300+i*34,y=66;c.moveTo(x,y+9);c.bezierCurveTo(x-16,y-9,x-4,y-20,x,y-8);c.bezierCurveTo(x+4,y-20,x+16,y-9,x,y+9);c.fill()}
 bar(42,640,240,oil,oil>25?'#ffb25a':'#c23a3a','LANTERN OIL');
 bar(42,692,240,sanity,'#9a7fd4','SANITY');
 bar(700,692,240,stamina,'#7fa88b','STAMINA');
 c.textAlign='left';c.font='700 20px Georgia,serif';c.fillStyle=hearts===1?'#ff6a5a':'#e8ddc4';
 c.fillText(Math.round(62+Math.max(0,1-Math.hypot(p.x-monster.x,p.y-monster.y)/8)*86)+' BPM',42,612);
 // minimap
 c.fillStyle='rgba(5,6,10,.7)';c.fillRect(1076,96,180,132);
 c.strokeStyle='rgba(255,178,90,.4)';c.strokeRect(1076,96,180,132);
 map.rows.forEach((row,y)=>{[...row].forEach((ch,x)=>{
  if(ch==='#'){c.fillStyle='#3a4356';c.fillRect(1084+x*10,104+y*10,9,9)}
  if(ch==='D'){c.fillStyle='#ffb25a';c.fillRect(1084+x*10,104+y*10,9,9)}})});
 c.fillStyle='#ffe3b0';c.beginPath();c.arc(1084+p.x*10,104+p.y*10,4,0,7);c.fill();
 c.strokeStyle='#ffe3b0';c.beginPath();c.moveTo(1084+p.x*10,104+p.y*10);
 c.lineTo(1084+(p.x+Math.cos(p.angle)*.8)*10,104+(p.y+Math.sin(p.angle)*.8)*10);c.stroke();
 c.textAlign='right';c.font='700 21px Georgia,serif';c.fillStyle='#ffe3b0';
 c.fillText(hasKey?'BELL WEIGHT HELD — TO THE DOOR':'TAKE THE BELL WEIGHT',1256,50);
 c.font='15px Georgia,serif';c.fillStyle='#c9b896';
 c.fillText('WASD move · mouse look · SHIFT run · F douse lantern',1256,76);
 if(msg){c.textAlign='center';c.font='italic 24px Georgia,serif';
  c.fillStyle='rgba(232,221,196,.94)';c.fillText(msg,640,600)}
 }
 if(paused&&state==='play'){c.fillStyle='rgba(3,4,8,.72)';c.fillRect(0,0,1280,720);c.textAlign='center';
  c.fillStyle='#ffe3b0';c.font='700 64px Georgia,serif';c.fillText('PAUSED',640,340);
  c.font='21px Georgia,serif';c.fillStyle='#c9b896';c.fillText('P resume · M mute · F douse lantern',640,398)}
 if(state==='title'&&!shot){c.fillStyle='rgba(3,4,8,.74)';c.fillRect(0,0,1280,720);c.textAlign='center';
  c.fillStyle='#ffe3b0';c.font='700 96px Georgia,serif';c.fillText('HOLLOWWICK',640,270);
  c.fillStyle='#c9b896';c.font='italic 27px Georgia,serif';
  c.fillText('You are the last lamplighter. The thing in the dark wants your light.',640,330);
  c.font='21px Georgia,serif';c.fillStyle='#e8ddc4';
  c.fillText('Take the bell weight in each room. Douse the lantern to hide — blind.',640,400);
  c.fillText('WASD move · mouse look · SHIFT run · F douse lantern',640,442);
  c.fillStyle='#ffb25a';c.font='700 27px Georgia,serif';c.fillText('CLICK TO LIGHT THE LANTERN',640,530)}
 if(state==='dead'){c.fillStyle='rgba(40,2,2,.66)';c.fillRect(0,0,1280,720);c.textAlign='center';
  drawMonster(c,{x:640,y:300},time,.96);
  c.fillStyle='#e8ddc4';c.font='700 84px Georgia,serif';c.fillText('THE WICK IS OUT',640,560);
  c.font='italic 25px Georgia,serif';c.fillStyle='#c9b896';c.fillText('It wears your light now. Click to try again.',640,612)}
 if(state==='escape'){const sky=c.createLinearGradient(0,0,0,720);
  sky.addColorStop(0,'#0d1626');sky.addColorStop(.55,'#33415e');sky.addColorStop(.78,'#c98a5a');sky.addColorStop(1,'#1a1410');
  c.fillStyle=sky;c.fillRect(0,0,1280,720);c.textAlign='center';
  const g=c.createRadialGradient(640,545,10,640,545,430);
  g.addColorStop(0,'rgba(255,205,140,.75)');g.addColorStop(1,'rgba(255,205,140,0)');
  c.fillStyle=g;c.fillRect(0,0,1280,720);
  c.fillStyle='#ffe0ae';c.beginPath();c.arc(522,522,30,0,7);c.fill(); // dawn sun
  c.fillStyle='#0a0d14'; // manor silhouette with belfry
  c.fillRect(150,470,300,110);c.beginPath();c.moveTo(130,470);c.lineTo(300,400);c.lineTo(470,470);c.closePath();c.fill();
  c.fillRect(830,470,300,110);c.beginPath();c.moveTo(810,470);c.lineTo(980,400);c.lineTo(1150,470);c.closePath();c.fill();
  c.fillRect(590,355,100,225);c.beginPath();c.moveTo(572,355);c.lineTo(640,288);c.lineTo(708,355);c.closePath();c.fill();c.fillRect(636,262,8,30);
  c.fillStyle='rgba(255,178,90,.9)'; // two windows still lit
  c.fillRect(225,505,16,26);c.fillRect(1035,505,16,26);c.fillRect(626,378,28,46);
  c.fillStyle='#0d0b09';c.fillRect(0,580,1280,140); // ground
  c.fillStyle='rgba(255,205,140,.18)';c.beginPath();c.moveTo(600,720);c.lineTo(632,580);c.lineTo(648,580);c.lineTo(690,720);c.closePath();c.fill(); // path
  c.fillStyle='#eef6ff';c.font='700 84px Georgia,serif';c.fillText('YOU ESCAPED',640,188);
  c.font='italic 26px Georgia,serif';c.fillStyle='#e8ddc4';
  c.fillText('Dawn. The manor keeps the dark — and whatever is still hungry in it.',640,242);
  c.font='21px Georgia,serif';c.fillText('Notes '+notes+'/4 · Oil '+Math.round(oil)+'% · Wick-hearts '+hearts+'/3',640,660);c.fillText('Click to play again',640,694);
  if(best>0)c.fillText('Best escape: '+best+' wick-hearts left',640,300)}
}
if(shot){state='play';
 if(shot==='1'){loadZone(0);p.x=1.5;p.y=8.5;p.angle=-.18;monster.x=4.5;monster.y=8.5;oil=82;msg='It is standing where the light ends.'}
 if(shot==='2'){loadZone(1);p.x=2.5;p.y=8.5;p.angle=.46;monster.x=4.5;monster.y=9.5;oil=34;hearts=2;sanity=58;msg='Oil is almost gone. It can smell the flame.'}
 if(shot==='3'){loadZone(2);p.x=7.5;p.y=8.5;p.angle=-Math.PI/2;monster.x=6.2;monster.y=5.5;oil=64;hasKey=true;items.forEach(i=>{if(i.kind==='key')i.taken=true});msg='Bell weight held. To the door, fast.'}
 if(shot==='4'){loadZone(4);items=[];state='escape';p.x=7.5;p.y=8.5;p.angle=-Math.PI/2;oil=38;msg=''}
 msgT=99;draw();
}else{loadZone(0);let last=performance.now();
 (function loop(now){const dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(loop)})(last)}
