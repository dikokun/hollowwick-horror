// First-person raycaster: textured walls, torch falloff, sprites, lantern in hand.
export function wallTexture(base){
 const t=document.createElement('canvas');t.width=t.height=128;const g=t.getContext('2d');
 g.fillStyle=`rgb(${base[0]},${base[1]},${base[2]})`;g.fillRect(0,0,128,128);
 for(let y=0;y<8;y++)for(let x=0;x<4;x++){const v=(x*37+y*61)%23-11;
  g.fillStyle=`rgb(${base[0]+v+14},${base[1]+v+10},${base[2]+v+8})`;
  g.fillRect(x*32+(y%2)*16-16,y*16+1,30,14)}
 g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<=8;y++)g.fillRect(0,y*16-1,128,2);
 g.fillStyle='rgba(20,14,8,.5)';
 for(let i=0;i<26;i++)g.fillRect((i*53)%128,(i*97)%128,3,9); // grime streaks
 g.fillStyle='rgba(255,230,190,.10)';g.fillRect(0,0,128,10);
 return t;
}
export function castRay(map,x,y,ang){
 const dx=Math.cos(ang),dy=Math.sin(ang);
 let mx=Math.floor(x),my=Math.floor(y);
 const ddx=Math.abs(1/(dx||1e-9)),ddy=Math.abs(1/(dy||1e-9));
 let sx,sy,sdx,sdy;
 if(dx<0){sx=-1;sdx=(x-mx)*ddx}else{sx=1;sdx=(mx+1-x)*ddx}
 if(dy<0){sy=-1;sdy=(y-my)*ddy}else{sy=1;sdy=(my+1-y)*ddy}
 let side=0,hit='.';
 for(let i=0;i<40;i++){
  if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}
  const row=map.rows[my];hit=row?row[mx]:'#';
  if(hit==='#'||hit==='D')break;
 }
 const dist=side===0?sdx-ddx:sdy-ddy;
 let wallX=side===0?y+dist*dy:x+dist*dx;wallX-=Math.floor(wallX);
 return{dist:Math.max(.05,dist),side,hit,wallX};
}
export function drawScene(c,map,p,tex,lit,oil,t){
 // ceiling and floor with gradient depth
 let g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,'#05060a');g.addColorStop(1,'#1a1410');
 c.fillStyle=g;c.fillRect(0,0,1280,360);
 g=c.createLinearGradient(0,360,0,720);g.addColorStop(0,'#3a2a1a');g.addColorStop(1,'#120c07');
 c.fillStyle=g;c.fillRect(0,360,1280,360);
 // ceiling beams
 c.fillStyle='rgba(30,20,12,.85)';
 for(let i=0;i<5;i++){const y=40+i*i*9;c.fillRect(0,y,1280,7+i*2)}
 // floor boards perspective lines
 c.strokeStyle='rgba(255,210,150,.16)';c.lineWidth=2;
 for(let i=-8;i<=8;i++){c.beginPath();c.moveTo(640+i*36,360);c.lineTo(640+i*220,720);c.stroke()}
 for(let i=1;i<9;i++){const y=360+Math.pow(i/9,2.2)*360;c.strokeStyle=`rgba(0,0,0,${.12+i*.05})`;c.beginPath();c.moveTo(0,y);c.lineTo(1280,y);c.stroke()}
 const fov=1.15,cols=320,colW=1280/cols,zbuf=[];
 const flick=1+Math.sin(t*11)*.03+Math.sin(t*23)*.018;
 const reach=(lit?3.2+oil*.055:1.15)*flick;
 for(let i=0;i<cols;i++){
  const ang=p.angle-fov/2+fov*i/cols;
  const r=castRay(map,p.x,p.y,ang);
  const corr=r.dist*Math.cos(ang-p.angle);zbuf.push(corr);
  const h=Math.min(1400,560/corr),y0=360-h/2;
  const sx=Math.floor(r.wallX*124);
  c.drawImage(tex,sx,0,4,128,i*colW,y0,colW+1,h);
  const shade=Math.min(.94,corr/reach)+(r.side?.14:0);
  c.fillStyle=r.hit==='D'?`rgba(120,70,20,${Math.min(.85,shade*.8)})`:`rgba(2,3,6,${shade})`;
  c.fillRect(i*colW,y0,colW+1,h);
  if(r.hit==='D'){c.fillStyle=`rgba(255,190,90,${Math.max(0,.5-corr*.08)})`;c.fillRect(i*colW,y0+h*.42,colW+1,3)}
 }
 return zbuf;
}
export function drawSprite(c,p,obj,zbuf,drawFn){
 const dx=obj.x-p.x,dy=obj.y-p.y,dist=Math.hypot(dx,dy);
 let rel=Math.atan2(dy,dx)-p.angle;
 while(rel>Math.PI)rel-=Math.PI*2;while(rel<-Math.PI)rel+=Math.PI*2;
 if(Math.abs(rel)>1.0||dist<.25)return;
 const screenX=640+Math.tan(rel)/Math.tan(.575)*640;
 const col=Math.max(0,Math.min(319,Math.floor(screenX/4)));
 if(zbuf[col]<dist-.15)return; // occluded by wall
 const size=560/dist;
 drawFn(screenX,360+size*.5,size,dist);
}
export function drawLantern(c,lit,t,bob){
 c.save();c.translate(1035,610+bob);c.rotate(Math.sin(t*1.8)*.03);
 c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.ellipse(0,118,120,20,0,0,7);c.fill();
 c.strokeStyle='#2a2f38';c.lineWidth=13;c.beginPath();c.arc(0,-88,52,Math.PI,0);c.stroke(); // handle
 c.fillStyle='#171c26';c.fillRect(-58,-92,116,20); // cap
 c.fillStyle='#232b3a';c.fillRect(-66,72,132,34); // base
 c.fillStyle='#c9a24a';c.fillRect(-66,72,132,7);
 const g=c.createRadialGradient(0,-6,6,0,-6,86);
 if(lit){g.addColorStop(0,'rgba(255,240,200,.98)');g.addColorStop(.35,'rgba(255,190,95,.9)');g.addColorStop(1,'rgba(120,60,15,.25)')}
 else{g.addColorStop(0,'rgba(70,80,95,.7)');g.addColorStop(1,'rgba(20,24,32,.4)')}
 c.fillStyle=g;c.fillRect(-52,-72,104,144);
 c.strokeStyle='#11151e';c.lineWidth=9;c.strokeRect(-52,-72,104,144);
 c.beginPath();c.moveTo(-52,-24);c.lineTo(52,-24);c.moveTo(-52,24);c.lineTo(52,24);c.stroke();
 if(lit){const f=1+Math.sin(t*13)*.16;
  c.fillStyle='#ffb25a';c.beginPath();c.ellipse(0,-8,17*f,30*f,0,0,7);c.fill();
  c.fillStyle='#fff3d0';c.beginPath();c.ellipse(0,-4,8*f,16*f,0,0,7);c.fill();
  const halo=c.createRadialGradient(0,-8,20,0,-8,340);
  halo.addColorStop(0,'rgba(255,185,95,.30)');halo.addColorStop(1,'rgba(255,185,95,0)');
  c.fillStyle=halo;c.beginPath();c.arc(0,-8,340,0,7);c.fill();}
 // hand gripping the handle from below-right: forearm, cuff, palm, curled fingers
 c.fillStyle='#1d2c4a';c.beginPath();c.moveTo(170,170);c.quadraticCurveTo(110,30,44,-96);c.lineTo(96,-128);c.quadraticCurveTo(150,-10,230,140);c.closePath();c.fill();
 c.fillStyle='#2a3d63';c.beginPath();c.moveTo(150,150);c.quadraticCurveTo(102,26,52,-88);c.lineTo(84,-108);c.quadraticCurveTo(132,-6,196,128);c.closePath();c.fill();
 c.fillStyle='#e8ddc4';c.beginPath();c.moveTo(46,-84);c.lineTo(88,-110);c.lineTo(100,-88);c.lineTo(60,-62);c.closePath();c.fill(); // shirt cuff
 c.fillStyle='#b98a63';c.beginPath();c.ellipse(38,-118,30,24,-.45,0,7);c.fill(); // palm shadow side
 c.fillStyle='#d9b28c';c.beginPath();c.ellipse(30,-126,28,22,-.45,0,7);c.fill(); // palm
 c.lineCap='round';
 const fingers=[[-16,-138,15],[-2,-148,17],[13,-152,17],[28,-148,15]];
 for(const[fx,fy,fl]of fingers){
  c.strokeStyle='#b98a63';c.lineWidth=15;c.beginPath();c.moveTo(fx+4,fy+16);c.quadraticCurveTo(fx,fy-fl*.4,fx+8,fy-fl);c.stroke();
  c.strokeStyle='#d9b28c';c.lineWidth=12;c.beginPath();c.moveTo(fx,fy+14);c.quadraticCurveTo(fx-3,fy-fl*.4,fx+5,fy-fl);c.stroke();}
 c.strokeStyle='#d9b28c';c.lineWidth=14;c.beginPath();c.moveTo(52,-104);c.quadraticCurveTo(66,-128,54,-146);c.stroke(); // thumb
 // gauge
 c.fillStyle='#0d1119';c.beginPath();c.arc(38,88,17,0,7);c.fill();
 c.strokeStyle='#e8c96a';c.lineWidth=3;c.beginPath();c.moveTo(38,88);c.lineTo(38+Math.cos(t*.7)*11,88+Math.sin(t*.7)*11);c.stroke();
 c.restore();
}
