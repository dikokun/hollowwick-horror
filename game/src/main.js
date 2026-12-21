// HOLLOWWICK — you are the last lamplighter. The thing in the dark wants your light.
import{ZONES,collides}from'./world.js';
import{makeMonster,updateMonster}from'./monster.js';
import{drawRoom,drawPickup,drawPlayer,drawMonster,lightMask,drawHUD,vignette}from'./render.js';
import{startAudio,setMuted,heartbeat,sting,pickup,doorSound,step}from'./audio.js';
const cv=document.getElementById('game'),c=cv.getContext('2d');
const shot=new URLSearchParams(location.search).get('shot');
let state='title',stamina=100,notes=0,paused=false,muted=false,best=+(localStorage.getItem('hollowwick-best')||0),zone=0,hearts=3,oil=100,hasKey=false,lit=true,msg='',msgT=0,trauma=0,stepT=0,time=0;
let p={x:150,y:360,angle:0},monster=null,items=[];
const keys={},mouse={x:900,y:360};
function loadZone(i){zone=i;const z=ZONES[i];p.x=z.spawn[0];p.y=z.spawn[1];monster=makeMonster(z);
 items=[...z.oil.map(o=>({x:o[0],y:o[1],kind:'oil'})),{x:z.key[0],y:z.key[1],kind:'key'}];if(i<4)items.push({x:200+i*260,y:150+((i*173)%420),kind:'note'});hasKey=false;msg=z.sub;msgT=4}
function reset(){hearts=3;oil=100;lit=true;loadZone(0);state='play'}
addEventListener('keydown',e=>{if([' ','arrowup','arrowdown'].includes(e.key.toLowerCase()))e.preventDefault();keys[e.key.toLowerCase()]=true;startAudio();
 if(e.key.toLowerCase()==='p'&&state==='play')paused=!paused;
 if(e.key.toLowerCase()==='m')muted=!muted;setMuted(muted);
 if(e.key.toLowerCase()==='f'&&state==='play')lit=!lit;
 if((e.key===' '||e.key==='Enter')&&state!=='play')reset()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)*1280/r.width;mouse.y=(e.clientY-r.top)*720/r.height});
cv.addEventListener('click',()=>{startAudio();if(state!=='play')reset()});
function update(dt){
 if(paused)return;
 time+=dt;if(msgT>0){msgT-=dt;if(msgT<=0)msg=''}
 if(state!=='play')return;
 const z=ZONES[zone],running=keys['shift']&&stamina>2,speed=running?238:158;
 stamina=Math.max(0,Math.min(100,stamina+(running?-26:15)*dt));
 let dx=(keys['d']?1:0)-(keys['a']?1:0),dy=(keys['s']?1:0)-(keys['w']?1:0);
 const len=Math.hypot(dx,dy)||1;
 if(dx||dy){const nx=p.x+dx/len*speed*dt,ny=p.y+dy/len*speed*dt;
  if(!collides(z,nx,p.y))p.x=nx; if(!collides(z,p.x,ny))p.y=ny;
  stepT-=dt;if(stepT<=0){stepT=running?.27:.42;step(running)}}
 p.angle=Math.atan2(mouse.y-p.y,mouse.x-p.x);
 if(lit){oil-=dt*(running?2.5:1.9);if(oil<=0){oil=0;lit=false;msg='The torch died. Find oil.';msgT=3}}
 const d=updateMonster(monster,z,p,dt,lit,running&&(dx||dy),zone);
 heartbeat(Math.max(0,1-d/520),dt);
 if(d<46){hearts--;sting();trauma=1;monster.state='drift';monster.x=ZONES[zone].monster[0];monster.y=ZONES[zone].monster[1];
  if(hearts<=0){state='dead'}else{msg='It took a heart of wick. Run.';msgT=3}}
 for(const it of items){if(!it.taken&&Math.hypot(p.x-it.x,p.y-it.y)<38){it.taken=true;pickup();
  if(it.kind==='oil'){oil=Math.min(100,oil+55);lit=true;msg='Oil. The flame stands up again.'}
  else if(it.kind==='note'){notes++;msg=['Note: "It counts the flames. Do not be the brightest."','Note: "Oil in the cellar. Keys where the dead prayed."','Note: "Douse the torch and it forgets your shape."','Note: "The bell rope is the way out. Do not ring it."'][notes-1]||'A note, too faded to read.'}
  else{hasKey=true;msg='The brass key. The door, quickly.'}msgT=3}}
 if(hasKey&&Math.abs(p.x-640)<62&&p.y<86){doorSound();
  if(zone>=ZONES.length-1){state='escape';best=Math.max(best,hearts);localStorage.setItem('hollowwick-best',best)}else loadZone(zone+1)}
 trauma=Math.max(0,trauma-dt*1.4);
}
function draw(){
 const z=ZONES[zone];
 c.save();
 if(trauma>0){const s=trauma*trauma*16;c.translate(Math.sin(time*47)*s,Math.cos(time*39)*s)}
 drawRoom(c,z,time);
 for(const it of items)if(!it.taken)drawPickup(c,it.x,it.y,it.kind,time);
 drawMonster(c,monster,time);
 drawPlayer(c,p,time);
 c.restore();
 lightMask(c,p,lit,oil,time);
 vignette(c,state==='dead'?1:hearts===1?.55:0);
 if(state==='play')drawHUD(c,{zoneName:z.name+' · NOTES '+notes+'/4',hearts,oil,hasKey,msg,stamina});
 if(state==='title'&&!shot){c.fillStyle='rgba(3,4,8,.72)';c.fillRect(0,0,1280,720);c.textAlign='center';
  c.fillStyle='#ffe3b0';c.font='700 96px Georgia,serif';c.fillText('HOLLOWWICK',640,270);
  c.fillStyle='#c9b896';c.font='italic 27px Georgia,serif';
  c.fillText('You are the last lamplighter. The thing in the dark wants your light.',640,330);
  c.font='21px Georgia,serif';c.fillStyle='#e8ddc4';
  c.fillText('Find the brass key in each of 5 rooms. Douse the torch to hide — blind.',640,400);
  c.fillText('WASD move · mouse aim · SHIFT run · F douse torch',640,442);
  c.fillStyle='#ffb25a';c.font='700 27px Georgia,serif';c.fillText('CLICK TO LIGHT THE TORCH',640,530)}
 if(paused&&state==='play'){c.fillStyle='rgba(3,4,8,.72)';c.fillRect(0,0,1280,720);c.textAlign='center';c.fillStyle='#ffe3b0';c.font='700 64px Georgia,serif';c.fillText('PAUSED',640,340);c.font='21px Georgia,serif';c.fillStyle='#c9b896';c.fillText('P resume · M mute · F douse torch',640,398)}
 if(state==='dead'){c.fillStyle='rgba(40,2,2,.66)';c.fillRect(0,0,1280,720);c.textAlign='center';
  drawMonster(c,{x:640,y:300},time,.96);
  c.fillStyle='#e8ddc4';c.font='700 84px Georgia,serif';c.fillText('THE WICK IS OUT',640,560);
  c.font='italic 25px Georgia,serif';c.fillStyle='#c9b896';c.fillText('It wears your light now. Click to try again.',640,612)}
 if(state==='escape'){c.fillStyle='rgba(10,18,28,.55)';c.fillRect(0,0,1280,720);c.textAlign='center';
  const g=c.createRadialGradient(640,180,20,640,180,520);g.addColorStop(0,'rgba(220,240,255,.85)');g.addColorStop(1,'rgba(220,240,255,0)');
  c.fillStyle=g;c.fillRect(0,0,1280,720);
  c.fillStyle='#eef6ff';c.font='700 84px Georgia,serif';c.fillText('YOU ESCAPED',640,420);
  c.font='italic 26px Georgia,serif';c.fillStyle='#c9d8e8';
  c.fillText('Dawn. The manor keeps the dark — and whatever is still hungry in it.',640,478);
  c.font='21px Georgia,serif';c.fillText('Click to play again',640,540);c.font='17px Georgia,serif';c.fillText('Best escape: '+best+' wick-hearts left',640,578)}
}
// Deterministic screenshot scenes (?shot=1..4): real renders of the game's own code.
if(shot){state='play';
 if(shot==='1'){loadZone(0);p.x=300;p.y=430;p.angle=-.25;monster.x=700;monster.y=350;oil=82;msg='It is standing where the light ends.'}
 if(shot==='2'){loadZone(1);p.x=470;p.y=470;p.angle=-1.1;monster.x=760;monster.y=250;oil=24;hearts=2;msg='Oil is almost gone. It can smell the flame.'}
 if(shot==='3'){loadZone(2);p.x=640;p.y=520;p.angle=-Math.PI/2;monster.x=640;monster.y=300;oil=64;hasKey=true;msg='The brass key. The door, quickly.'}
 if(shot==='4'){loadZone(4);state='escape';p.x=640;p.y=560;p.angle=-Math.PI/2;monster.x=430;monster.y=430;oil=38}
 if(shot==='4')msg='';msgT=99;draw();
}else{loadZone(0);let last=performance.now();
 (function loop(now){const dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(loop)})(last)}
