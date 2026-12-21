// Procedural dread: drone, heartbeat, whisper-noise, sting. No audio files.
let ctx,master,heartTimer=0;
export function startAudio(){if(ctx)return;ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
 const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=55;g.gain.value=.05;o.connect(g);g.connect(master);o.start();
 const o2=ctx.createOscillator(),g2=ctx.createGain();o2.type='triangle';o2.frequency.value=55.7;g2.gain.value=.03;o2.connect(g2);g2.connect(master);o2.start();}
function blip(freq,dur,type='sine',vol=.15){if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(30,freq*.5),ctx.currentTime+dur);g.gain.setValueAtTime(vol,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur);o.connect(g);g.connect(master);o.start();o.stop(ctx.currentTime+dur)}
export function setMuted(m){if(master)master.gain.value=m?0:.5}
export function heartbeat(danger,dt){if(!ctx)return;heartTimer-=dt;if(heartTimer<=0){heartTimer=1.15-danger*.65;blip(58,.16,'sine',.12+danger*.2);setTimeout(()=>blip(52,.13,'sine',.09+danger*.14),170)}}
export const sting=()=>{blip(880,.7,'sawtooth',.12);blip(1174,.9,'square',.06);blip(49,1.1,'sine',.3)};
export const pickup=()=>blip(660,.25,'triangle',.12);
export const doorSound=()=>{blip(98,.8,'sawtooth',.08);blip(147,.6,'triangle',.06)};
export const step=run=>blip(run?90:72,.07,'sine',.035);
