// Rendering: lived-in rooms, torch cone light-mask, the half-seen Wick-Thief, HUD.
const PAL={void:'#0a0b0e',cold:'#1b2230',fog:'#2e3a4a',amber:'#ffb25a',core:'#ffe3b0',sick:'#7fa88b',blood:'#8e2b2b'};
function prop(c,type,x,y,t){
 c.save();c.translate(x,y);
 if(type==='table'){c.fillStyle='#3a2b22';c.fillRect(-70,-26,140,52);c.fillStyle='#54402f';c.fillRect(-62,-19,124,38);c.fillStyle='#d8c9a3';c.fillRect(-30,-8,44,18)}
 else if(type==='chair'){c.fillStyle='#2e2119';c.fillRect(-18,-18,36,36);c.fillStyle='#463325';c.fillRect(-18,-18,36,10)}
 else if(type==='barrel'){c.fillStyle='#3d2c1e';c.beginPath();c.arc(0,0,30,0,7);c.fill();c.strokeStyle='#191008';c.lineWidth=5;c.beginPath();c.arc(0,0,21,0,7);c.stroke()}
 else if(type==='crate'){c.fillStyle='#43331f';c.fillRect(-32,-32,64,64);c.strokeStyle='#211709';c.lineWidth=4;c.strokeRect(-32,-32,64,64);c.beginPath();c.moveTo(-32,-32);c.lineTo(32,32);c.moveTo(32,-32);c.lineTo(-32,32);c.stroke()}
 else if(type==='shelf'){c.fillStyle='#2b2018';c.fillRect(-26,-110,52,220);for(let i=0;i<6;i++){c.fillStyle=['#5a2e2e','#2e4a5a','#5a4a2e','#3a5a3a'][i%4];c.fillRect(-18,-100+i*36,36,24)}}
 else if(type==='portrait'){c.fillStyle='#6a5326';c.fillRect(-42,-56,84,112);c.fillStyle='#141a24';c.fillRect(-34,-48,68,96);c.fillStyle='#c9b896';c.beginPath();c.ellipse(0,-14,17,23,0,0,7);c.fill();c.fillStyle='#0a0b0e';c.beginPath();c.arc(-6,-18,3,0,7);c.arc(6,-18,3,0,7);c.fill();c.fillRect(-7,2,14,3)}
 else if(type==='window'){c.fillStyle='#9fc4d8';c.globalAlpha=.75;c.fillRect(-55,-70,110,140);c.globalAlpha=1;c.strokeStyle='#10141c';c.lineWidth=7;c.strokeRect(-55,-70,110,140);c.beginPath();c.moveTo(0,-70);c.lineTo(0,70);c.moveTo(-55,0);c.lineTo(55,0);c.stroke();c.fillStyle='#e8f4ff';c.beginPath();c.arc(28,-38,15,0,7);c.fill()}
 else if(type==='chandelier'){c.strokeStyle='#6a5326';c.lineWidth=5;c.beginPath();c.arc(0,0,58,0,7);c.stroke();for(let i=0;i<8;i++){const a=i/8*6.283,fx=Math.cos(a)*58,fy=Math.sin(a)*58;c.fillStyle=PAL.core;c.beginPath();c.ellipse(fx,fy-8,5,11+Math.sin(t*9+i)*2,0,0,7);c.fill()}}
 else if(type==='candle'){const f=1+Math.sin(t*11+x)*.18;c.fillStyle='#e8ddc4';c.fillRect(-4,-12,8,20);c.fillStyle=PAL.amber;c.beginPath();c.ellipse(0,-20,6,12*f,0,0,7);c.fill();c.fillStyle=PAL.core;c.beginPath();c.ellipse(0,-18,3,7*f,0,0,7);c.fill()}
 else if(type==='stairs'){for(let i=0;i<7;i++){c.fillStyle=`rgb(${44+i*6},${36+i*5},${30+i*4})`;c.fillRect(-90+i*13,-70+i*19,180-i*26,17)}}
 else if(type==='altar'){c.fillStyle='#cfc4ae';c.fillRect(-110,-34,220,68);c.fillStyle='#8e2b2b';c.fillRect(-110,-34,220,14);c.fillStyle='#e8ddc4';c.fillRect(-8,-72,16,42);c.fillRect(-24,-60,48,12)}
 else if(type==='statue'){c.fillStyle='#5a6470';c.beginPath();c.ellipse(0,-34,20,28,0,0,7);c.fill();c.fillRect(-24,-8,48,76);c.fillStyle='#0a0b0e';c.beginPath();c.arc(-7,-38,3.5,0,7);c.arc(7,-38,3.5,0,7);c.fill()}
 else if(type==='plant'){c.fillStyle='#3a2b1e';c.fillRect(-24,16,48,30);for(let i=0;i<9;i++){const a=-2.6+i*.42;c.strokeStyle=i%2?'#2e5a3a':'#477a4a';c.lineWidth=6;c.beginPath();c.moveTo(0,18);c.quadraticCurveTo(Math.cos(a)*44,Math.sin(a)*44,Math.cos(a)*72,Math.sin(a)*72+16);c.stroke()}}
 else if(type==='fountain'){c.fillStyle='#33424e';c.beginPath();c.arc(0,0,72,0,7);c.fill();c.fillStyle='#4a7086';c.beginPath();c.arc(0,0,58,0,7);c.fill();c.fillStyle='#bfe0f2';c.beginPath();c.arc(-14,-10,18,0,7);c.fill()}
 else if(type==='puddle'){c.fillStyle='rgba(90,140,170,.4)';c.beginPath();c.ellipse(0,0,86,30,.3,0,7);c.fill();c.fillStyle='rgba(200,230,255,.35)';c.beginPath();c.ellipse(-22,-6,34,9,.3,0,7);c.fill()}
 else if(type==='bell'){c.fillStyle='#8a6f34';c.beginPath();c.moveTo(-58,52);c.quadraticCurveTo(-52,-58,0,-72);c.quadraticCurveTo(52,-58,58,52);c.closePath();c.fill();c.fillStyle='#5f4b20';c.fillRect(-64,48,128,16);c.beginPath();c.arc(0,76,15,0,7);c.fill()}
 else if(type==='rope'){c.strokeStyle='#9a7d4f';c.lineWidth=7;c.beginPath();c.moveTo(0,-90);c.quadraticCurveTo(14,0,0,110);c.stroke()}
 c.restore();
}
export function drawRoom(c,z,t){
 c.fillStyle=z.floor;c.fillRect(0,0,1280,720);
 c.strokeStyle='rgba(255,255,255,.045)';c.lineWidth=2;
 for(let x=0;x<1280;x+=80){c.beginPath();c.moveTo(x,0);c.lineTo(x,720);c.stroke()}
 for(let y=0;y<720;y+=80){c.beginPath();c.moveTo(0,y);c.lineTo(1280,y);c.stroke()}
 c.fillStyle=z.rug;c.fillRect(340,190,600,340);c.strokeStyle='rgba(255,220,170,.25)';c.lineWidth=4;c.strokeRect(360,210,560,300);
 for(const p of z.props)prop(c,p[0],p[1],p[2],t);
 for(const w of z.walls){c.fillStyle='#11161f';c.fillRect(w[0],w[1]+10,w[2],w[3]);c.fillStyle='#2a3444';c.fillRect(w[0],w[1],w[2],w[3]);c.fillStyle='#46536a';if(w[2]>w[3])c.fillRect(w[0],w[1],w[2],5);else c.fillRect(w[0],w[1],5,w[3])}
 // exit door, top centre
 c.fillStyle='#1c1208';c.fillRect(588,0,104,52);c.strokeStyle='#8a6f34';c.lineWidth=4;c.strokeRect(588,0,104,52);
 c.fillStyle=PAL.amber;c.beginPath();c.arc(676,28,5,0,7);c.fill();
}
export function drawPickup(c,x,y,kind,t,scale=1){
 const bob=Math.sin(t*3+x)*4*scale;c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.ellipse(x,y+24*scale,18*scale,5*scale,0,0,7);c.fill();c.save();c.translate(x,y+bob);c.scale(scale,scale);
 if(kind==='oil'){c.fillStyle='#7a4a1e';c.fillRect(-13,-18,26,36);c.fillStyle=PAL.amber;c.fillRect(-13,-18,26,9);c.fillStyle=PAL.core;c.beginPath();c.ellipse(0,2,6,10,0,0,7);c.fill()}
 else if(kind==='candle'){c.fillStyle='#2a2118';c.fillRect(-16,14,32,6);c.fillStyle='#e8ddc4';c.fillRect(-8,-14,16,30);c.fillStyle='#c9b896';c.fillRect(-8,-14,5,30);const f=1+Math.sin(t*11+x)*.15;c.fillStyle='#ffb25a';c.beginPath();c.ellipse(0,-24,6*f,12*f,0,0,7);c.fill();c.fillStyle='#fff3d0';c.beginPath();c.ellipse(0,-21,3*f,7*f,0,0,7);c.fill()}
 else if(kind==='note'){c.fillStyle='#e8ddc4';c.fillRect(-14,-18,28,36);c.fillStyle='#8e2b2b';c.fillRect(-14,-18,28,7);c.strokeStyle='#5a4a33';c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-9,-4+i*7);c.lineTo(9,-4+i*7);c.stroke()}}
 else{c.strokeStyle='#e8c96a';c.lineWidth=6;c.beginPath();c.arc(-12,0,13,0,7);c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(34,0);c.moveTo(24,0);c.lineTo(24,12);c.moveTo(34,0);c.lineTo(34,15);c.stroke()}
 c.restore();
 const g=c.createRadialGradient(x,y,2,x,y,66*scale);g.addColorStop(0,'rgba(255,190,100,.4)');g.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,66*scale,0,7);c.fill();
}
export function drawPlayer(c,p,t){
 // Upright 3/4 figure (readable in screenshots), flips with aim direction.
 const dir=Math.cos(p.angle)>=0?1:-1,step=Math.sin(t*9)*6,bob=Math.abs(Math.sin(t*9))*2;
 c.save();c.translate(p.x,p.y);c.scale(dir*1.55,1.55);
 c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.ellipse(0,26,22,7,0,0,7);c.fill();
 // legs and boots
 c.strokeStyle='#1a2233';c.lineWidth=8;c.lineCap='round';
 c.beginPath();c.moveTo(-4,8);c.lineTo(-6+step,24);c.stroke();
 c.beginPath();c.moveTo(5,8);c.lineTo(7-step,24);c.stroke();
 c.fillStyle='#100c08';c.beginPath();c.ellipse(-4+step,26,7,3.4,0,0,7);c.ellipse(9-step,26,7,3.4,0,0,7);c.fill();
 // long coat with tails
 c.fillStyle='#1f2c47';c.beginPath();c.moveTo(-13,-16-bob);c.quadraticCurveTo(-18,10,-15,22);c.quadraticCurveTo(-7,16,-2,22);c.quadraticCurveTo(3,15,9,21);c.quadraticCurveTo(14,8,12,-16-bob);c.quadraticCurveTo(0,-22-bob,-13,-16-bob);c.fill();
 c.fillStyle='#2a3d63';c.beginPath();c.moveTo(-9,-17-bob);c.quadraticCurveTo(-11,6,-8,18);c.quadraticCurveTo(0,13,7,18);c.quadraticCurveTo(10,4,8,-17-bob);c.quadraticCurveTo(0,-21-bob,-9,-17-bob);c.fill();
 c.strokeStyle='#c9a24a';c.lineWidth=1.8;c.beginPath();c.moveTo(8,-15-bob);c.quadraticCurveTo(10,2,7,17);c.stroke();
 c.fillStyle='#e8c96a';for(let i=0;i<3;i++){c.beginPath();c.arc(4,-10+i*8-bob,1.7,0,7);c.fill()} // buttons
 c.fillStyle='#5a3d1e';c.fillRect(-10,-2-bob,20,5);c.fillStyle='#c9a24a';c.fillRect(-3,-2-bob,6,5); // belt
 // left arm swinging
 c.strokeStyle='#24365a';c.lineWidth=7;c.beginPath();c.moveTo(-10,-13-bob);c.quadraticCurveTo(-17,-2,-15+step*.7,8);c.stroke();
 c.fillStyle='#d9b28c';c.beginPath();c.arc(-15+step*.7,10,4,0,7);c.fill();
 // scarf
 c.fillStyle='#8e2b2b';c.beginPath();c.ellipse(1,-19-bob,10,5.4,0,0,7);c.fill();
 c.fillStyle='#a83a3a';c.beginPath();c.moveTo(-7,-18-bob);c.quadraticCurveTo(-20,-14-bob+step*.4,-24,-6);c.quadraticCurveTo(-15,-8,-6,-11-bob);c.closePath();c.fill();
 // head, face, hair
 c.fillStyle='#d9b28c';c.beginPath();c.ellipse(2,-29-bob,9,11,0,0,7);c.fill();
 c.fillStyle='#241a12';c.beginPath();c.ellipse(-3,-32-bob,7,9,-.3,0,7);c.fill();
 c.fillStyle='#1a120a';c.beginPath();c.arc(7,-30-bob,1.6,0,7);c.fill(); // eye
 c.strokeStyle='rgba(90,50,30,.8)';c.lineWidth=1.3;c.beginPath();c.moveTo(6,-23-bob);c.lineTo(10,-23-bob);c.stroke(); // mouth
 // lamplighter cap
 c.fillStyle='#141e33';c.beginPath();c.ellipse(1,-38-bob,11,6.4,0,Math.PI,0);c.fill();c.fillRect(-10,-39-bob,22,4);
 c.fillStyle='#0d1424';c.beginPath();c.ellipse(13,-36-bob,8,3,0,0,7);c.fill(); // brim
 c.fillStyle='#e8c96a';c.beginPath();c.arc(3,-39-bob,3,0,7);c.fill();
 c.fillStyle='#ffb25a';c.beginPath();c.ellipse(3,-39-bob,1.5,2.3,0,0,7);c.fill();
 // right arm raised with torch
 c.strokeStyle='#24365a';c.lineWidth=7.4;c.beginPath();c.moveTo(10,-13-bob);c.quadraticCurveTo(20,-16-bob,26,-22-bob);c.stroke();
 c.fillStyle='#d9b28c';c.beginPath();c.arc(27,-23-bob,4.4,0,7);c.fill();
 c.strokeStyle='#5a3d1e';c.lineWidth=5;c.beginPath();c.moveTo(24,-18-bob);c.lineTo(32,-34-bob);c.stroke();
 c.fillStyle='#3a2812';c.beginPath();c.ellipse(33,-36-bob,5,7,.4,0,7);c.fill();
 const f=1+Math.sin(t*13)*.22;
 c.fillStyle=PAL.amber;c.beginPath();c.ellipse(35,-47-bob,8*f,13*f,.25,0,7);c.fill();
 c.fillStyle=PAL.core;c.beginPath();c.ellipse(35,-45-bob,4.4*f,7.4*f,.25,0,7);c.fill();
 c.restore();
}
export function drawMonster(c,m,t,alpha=1){
 c.save();c.translate(m.x,m.y);c.globalAlpha=alpha;
 const sway=Math.sin(t*1.7)*7;
 c.fillStyle='rgba(0,0,0,.65)';c.beginPath();c.ellipse(0,58,42,13,0,0,7);c.fill();
 c.fillStyle='#07080c';c.beginPath();c.moveTo(-30,62);c.quadraticCurveTo(-38,-40,-16,-86);c.quadraticCurveTo(0,-104,17,-86);c.quadraticCurveTo(38,-38,30,62);c.quadraticCurveTo(12,48,0,62);c.quadraticCurveTo(-14,48,-30,62);c.fill(); // tattered shroud
 c.strokeStyle='#0d0f14';c.lineWidth=13;c.lineCap='round';
 c.beginPath();c.moveTo(-24,-52);c.quadraticCurveTo(-58,-6,-50+sway,58);c.stroke(); // long arms
 c.beginPath();c.moveTo(24,-52);c.quadraticCurveTo(58,-6,50-sway,58);c.stroke();
 c.strokeStyle='#8d8069';c.lineWidth=5;c.beginPath();c.moveTo(-50+sway,50);c.lineTo(-50+sway,60);c.moveTo(50-sway,50);c.lineTo(50-sway,60);c.stroke(); // wrists
 c.strokeStyle='#b3a487';c.lineWidth=2.6;
 for(const s of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(s*50-(s>0?sway:-sway),58);c.lineTo(s*(45+i*7)-(s>0?sway:-sway),73+i*4);c.stroke()} // claws
 c.fillStyle='#a99c80';c.beginPath();c.ellipse(sway*.4,-88,17,25,sway*.01,0,7);c.fill(); // dim ivory face
 c.strokeStyle='rgba(40,34,24,.6)';c.lineWidth=1.6;c.beginPath();c.moveTo(sway*.4-10,-104);c.lineTo(sway*.4-4,-88);c.lineTo(sway*.4-9,-74);c.moveTo(sway*.4+8,-106);c.lineTo(sway*.4+5,-92);c.stroke(); // cracks
 c.fillStyle='#050608';c.beginPath();c.ellipse(-7+sway*.4,-94,4.6,8,0,0,7);c.ellipse(7+sway*.4,-94,4.6,8,0,0,7);c.fill(); // hollow eyes
 c.beginPath();c.ellipse(sway*.4,-70,5.5,11,0,0,7);c.fill(); // open mouth
 c.restore();
}
export function lightMask(c,p,lit,oil,t){
 const dark=document.createElement('canvas');dark.width=1280;dark.height=720;const d=dark.getContext('2d');
 d.fillStyle='rgba(3,4,8,.84)';d.fillRect(0,0,1280,720);
 d.globalCompositeOperation='destination-out';
 const flick=1+Math.sin(t*11)*.035+Math.sin(t*23)*.02;
 const R=(lit?190+oil*3.8:70)*flick;
 let g=d.createRadialGradient(p.x,p.y,8,p.x,p.y,R*.62);
 g.addColorStop(0,'rgba(0,0,0,.96)');g.addColorStop(1,'rgba(0,0,0,0)');
 d.fillStyle=g;d.beginPath();d.arc(p.x,p.y,R*.62,0,7);d.fill();
 if(lit){const len=R*2.15,spread=.46;
  g=d.createRadialGradient(p.x,p.y,20,p.x+Math.cos(p.angle)*len,p.y+Math.sin(p.angle)*len,len);
  g.addColorStop(0,'rgba(0,0,0,.98)');g.addColorStop(.65,'rgba(0,0,0,.95)');g.addColorStop(1,'rgba(0,0,0,0)');
  d.fillStyle=g;d.beginPath();d.moveTo(p.x,p.y);
  d.arc(p.x,p.y,len,p.angle-spread,p.angle+spread);d.closePath();d.fill();}
 c.drawImage(dark,0,0);
 if(lit){const g2=c.createRadialGradient(p.x,p.y,10,p.x,p.y,R*1.5);
  g2.addColorStop(0,'rgba(255,178,90,.30)');g2.addColorStop(1,'rgba(255,178,90,0)');
  c.fillStyle=g2;c.beginPath();c.arc(p.x,p.y,R*1.5,0,7);c.fill()}
 // dust motes in the cone
 c.fillStyle='rgba(255,227,176,.55)';
 for(let i=0;i<26;i++){const a=p.angle+Math.sin(i*37.7+t*.4)*.4,r=60+((i*89+t*22)%330);
  c.fillRect(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r+Math.sin(t+i)*6,2.4,2.4)}
}
export function drawHUD(c,s){
 c.save();c.textAlign='left';
 c.fillStyle='rgba(5,6,10,.62)';c.fillRect(24,22,356,118);c.strokeStyle='rgba(255,178,90,.4)';c.lineWidth=2;c.strokeRect(24,22,356,118);
 c.fillStyle=PAL.core;c.font='700 25px Georgia,serif';c.fillText('HOLLOWWICK',42,56);
 c.font='16px Georgia,serif';c.fillStyle='#c9b896';c.fillText(s.zoneName,42,82);
 for(let i=0;i<3;i++){c.fillStyle=i<s.hearts?PAL.blood:'#2a2f3a';c.beginPath();
  const x=52+i*36,y=110;c.moveTo(x,y+8);c.bezierCurveTo(x-15,y-8,x-4,y-18,x,y-7);c.bezierCurveTo(x+4,y-18,x+15,y-8,x,y+8);c.fill()}
 c.fillStyle='#141a24';c.fillRect(168,96,188,15);c.fillStyle=s.oil>25?PAL.amber:PAL.blood;c.fillRect(168,96,188*Math.max(0,s.oil)/100,15);
 c.strokeStyle='rgba(255,227,176,.6)';c.strokeRect(168,96,188,15);
 c.fillStyle='#e8ddc4';c.font='13px Georgia,serif';c.fillText('TORCH OIL',168,90);
 c.fillStyle='#141a24';c.fillRect(42,124,314,7);c.fillStyle='#7fa88b';c.fillRect(42,124,314*Math.max(0,s.stamina??100)/100,7);
 c.textAlign='right';c.font='700 21px Georgia,serif';c.fillStyle=PAL.core;
 c.fillText(s.hasKey?'KEY HELD — REACH THE DOOR':'FIND THE BRASS KEY',1252,50);
 c.font='15px Georgia,serif';c.fillStyle='#c9b896';c.fillText('WASD move · mouse aim · SHIFT run · F douse torch',1252,76);
 if(s.msg){c.textAlign='center';c.font='italic 24px Georgia,serif';c.fillStyle='rgba(232,221,196,.92)';c.fillText(s.msg,640,668)}
 c.restore();
}
export function vignette(c,red=0){
 const g=c.createRadialGradient(640,360,300,640,360,780);
 g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(${red?90:0},0,0,${.55+red*.3})`);
 c.fillStyle=g;c.fillRect(0,0,1280,720);
}
