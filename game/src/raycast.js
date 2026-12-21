// First-person raycaster: textured walls, torch falloff, sprites, lantern in hand.
export function wallTexture(base){
 const t=document.createElement('canvas');t.width=t.height=128;const g=t.getContext('2d');
 g.fillStyle=`rgb(${base[0]},${base[1]},${base[2]})`;g.fillRect(0,0,128,128);
 for(let y=0;y<16;y++)for(let x=0;x<8;x++){const v=(x*37+y*61)%23-11;
  g.fillStyle=`rgb(${base[0]+v+14},${base[1]+v+10},${base[2]+v+8})`;
  g.fillRect(x*16+(y%2)*8-8,y*8+1,14,6)}
 g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<=16;y++)g.fillRect(0,y*8-1,128,1);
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
 for(let i=0;i<64;i++){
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
 let g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,'#0a0806');g.addColorStop(1,'#171008');
 c.fillStyle=g;c.fillRect(0,0,1280,360);
 g=c.createLinearGradient(0,360,0,720);g.addColorStop(0,'#1c130b');g.addColorStop(1,'#050302');
 c.fillStyle=g;c.fillRect(0,360,1280,360);
 const dirX=Math.cos(p.angle),dirY=Math.sin(p.angle);
 const planeX=-dirY*.66,planeY=dirX*.66;
 // ceiling casting: dark planks and beams move with the player, closing the room
 for(let y=356;y>0;y-=4){
  const rowDist=320/(360-y);
  const stepX=rowDist*2*planeX/1280,stepY=rowDist*2*planeY/1280;
  let fx=p.x+rowDist*(dirX-planeX),fy=p.y+rowDist*(dirY-planeY);
  const shade=Math.max(0,1-rowDist/(lit?4.2:1.3));
  for(let x=0;x<1280;x+=16){
   const tx=Math.floor(fx*2),ty=Math.floor(fy*2);
   const beam=(ty%4===0)?.45:((tx+ty)%2===0)?.8:.62;
   const v=Math.floor(46*shade*beam);
   c.fillStyle=`rgb(${v+6},${Math.floor(v*.72)+4},${Math.floor(v*.48)+3})`;
   c.fillRect(x,y-4,16,4);
   fx+=stepX*16;fy+=stepY*16;
  }
 }
 // floor casting: boards move with the player, anchored to the walls
 for(let y=364;y<720;y+=4){
  const rowDist=320/(y-360);
  const stepX=rowDist*2*planeX/1280,stepY=rowDist*2*planeY/1280;
  let fx=p.x+rowDist*(dirX-planeX),fy=p.y+rowDist*(dirY-planeY);
  const shade=Math.max(0,1-rowDist/(lit?4.6:1.4));
  for(let x=0;x<1280;x+=16){
   const tx=Math.floor(fx*2),ty=Math.floor(fy*2);
   const board=((tx+ty)%2===0)?1:.72;
   const v=Math.floor(58*shade*board);
   c.fillStyle=`rgb(${v+8},${Math.floor(v*.72)+5},${Math.floor(v*.45)+3})`;
   c.fillRect(x,y,16,4);
   fx+=stepX*16;fy+=stepY*16;
  }
 }
 // ceiling casting: dark planks and beams, so rooms read as interiors, not open sky
 for(let y=356;y>=0;y-=4){
  const rowDist=280/(360-y);
  const stepX=rowDist*2*planeX/1280,stepY=rowDist*2*planeY/1280;
  let fx=p.x+rowDist*(dirX-planeX),fy=p.y+rowDist*(dirY-planeY);
  const shade=Math.max(0,1-rowDist/(lit?4.2:1.3));
  for(let x=0;x<1280;x+=16){
   const tx=Math.floor(fx*2),ty=Math.floor(fy*2);
   const beam=(ty%4===0)?.45:1;
   const plank=((tx+ty)%2===0)?1:.82;
   const v=Math.floor(44*shade*beam*plank);
   c.fillStyle=`rgb(${v+6},${Math.floor(v*.74)+4},${Math.floor(v*.5)+3})`;
   c.fillRect(x,y-4,16,4);
   fx+=stepX*16;fy+=stepY*16;
  }
 }
 // dust motes in lantern light
 if(lit){c.fillStyle='rgba(255,220,170,.35)';
  for(let i=0;i<0;i++){const dx=(i*173+Math.floor(p.x*90))%1280,dy=(i*97+Math.floor(p.y*60))%520+90;
   c.fillRect(dx,dy,2,2)}}
 const fov=1.15,cols=320,colW=1280/cols,zbuf=[];
 const flick=1+Math.sin(t*11)*.03+Math.sin(t*23)*.018;
 const reach=(lit?1.9+oil*.032:0.55)*flick;
 for(let i=0;i<cols;i++){
  const ang=p.angle-fov/2+fov*i/cols;
  const r=castRay(map,p.x,p.y,ang);
  const corr=r.dist*Math.cos(ang-p.angle);zbuf.push(corr);
  const h=Math.min(1600,640/corr),y0=360-h/2;
  const sx=Math.floor(r.wallX*124);
  c.drawImage(tex,sx,0,4,128,i*colW,y0,colW+1,h);
  const shade=Math.min(.88,corr/reach)+(r.side?.12:0);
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
 if(zbuf[col]<dist-.35)return; // occluded by wall
 const size=640/dist;
 drawFn(screenX,360+size*.5,size,dist);
}
export function drawLantern(c,lit,t,bob){
 c.save();c.translate(1085,598+bob);c.scale(.8,.8);c.rotate(Math.sin(t*1.8)*.03);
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
 // simple fist wrapped around the handle
 c.fillStyle='#1d2c4a';c.beginPath();c.moveTo(215,200);c.quadraticCurveTo(130,30,52,-78);c.lineTo(92,-104);c.quadraticCurveTo(155,-6,275,170);c.closePath();c.fill();
 c.fillStyle='#e8ddc4';c.beginPath();c.moveTo(52,-80);c.lineTo(88,-104);c.lineTo(100,-80);c.lineTo(66,-56);c.closePath();c.fill();
 // fingers curled over the handle bar, thumb below it
 c.strokeStyle='#dcb98f';c.lineWidth=15;c.lineCap='round';
 for(let i=0;i<4;i++){c.beginPath();c.moveTo(-26+i*17,-118);c.quadraticCurveTo(-28+i*17,-96,-20+i*17,-84);c.stroke()}
 c.strokeStyle='#c9a582';c.lineWidth=13;c.beginPath();c.moveTo(34,-92);c.quadraticCurveTo(16,-76,-2,-80);c.stroke();
 c.fillStyle='#dcb98f';c.beginPath();c.ellipse(16,-122,30,17,-.35,0,7);c.fill();
 // gauge
 c.fillStyle='#0d1119';c.beginPath();c.arc(38,88,17,0,7);c.fill();
 c.strokeStyle='#e8c96a';c.lineWidth=3;c.beginPath();c.moveTo(38,88);c.lineTo(38+Math.cos(t*.7)*11,88+Math.sin(t*.7)*11);c.stroke();
 c.restore();
}
