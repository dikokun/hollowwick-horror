// The Wick-Thief: drift, suspicion, hunt, feed. Light attracts it; darkness hides you.
import{collides,lineBlocked}from'./world.js';
export function makeMonster(z){return{x:z.monster[0],y:z.monster[1],state:'drift',tx:z.monster[0],ty:z.monster[1],timer:0,seen:0}}
export function updateMonster(m,z,p,dt,lit,running,zone=0){
 const d=Math.hypot(p.x-m.x,p.y-m.y),los=!lineBlocked(z,m.x,m.y,p.x,p.y);
 const senses=los&&((lit&&d<430)||d<(running?210:95));
 if(senses){m.state='hunt';m.tx=p.x;m.ty=p.y;m.seen=2.2}
 else if(m.state==='hunt'){m.seen-=dt;if(m.seen<=0)m.state='suspicion'}
 let speed=(m.state==='hunt'?148:m.state==='suspicion'?92:46)*(1+zone*.07);
 if(m.state==='drift'){m.timer-=dt;if(m.timer<=0){m.timer=3+Math.random()*3;m.tx=110+Math.random()*1060;m.ty=100+Math.random()*520}}
 const dx=m.tx-m.x,dy=m.ty-m.y,dist=Math.hypot(dx,dy);
 if(dist>8){const nx=m.x+dx/dist*speed*dt,ny=m.y+dy/dist*speed*dt;
  if(!collides(z,nx,m.y,20))m.x=nx; if(!collides(z,m.x,ny,20))m.y=ny;
  if(collides(z,nx,ny,20)){m.tx=m.x+(Math.random()-.5)*300;m.ty=m.y+(Math.random()-.5)*300}}
 else if(m.state==='suspicion')m.state='drift';
 return d;
}
