(() => {
  "use strict";
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);
  const scoreEl=$("score"), bestEl=$("best"), livesEl=$("lives"), overlay=$("overlay");
  const W=900,H=560;
  let state="ready", score=0, lives=3, best=Number(localStorage.getItem("neonOrbitBest")||0);
  let player, hazards=[], orbs=[], particles=[], stars=[], last=0, spawn=0, orbSpawn=0, elapsed=0;
  let keys={left:false,right:false}, pointerX=null, soundOn=true, audioCtx=null, musicTimer=null, musicStep=0;
  bestEl.textContent=String(best).padStart(4,"0");
  for(let i=0;i<95;i++) stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+.3,s:Math.random()*.45+.12,a:Math.random()*.6+.2});

  function audio(){if(!soundOn)return null;try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==="suspended")audioCtx.resume();return audioCtx}catch(e){return null}}
  function tone(freq,duration,type="sine",volume=.035,slide=0){const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(freq,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),a.currentTime+duration);g.gain.setValueAtTime(volume,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+duration);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+duration)}
  function sfx(name){if(!soundOn)return;if(name==="collect"){tone(660,.12,"sine",.05,420);setTimeout(()=>tone(1040,.14,"sine",.035,180),55)}else if(name==="hit"){tone(180,.28,"sawtooth",.06,-110);tone(90,.3,"triangle",.04,-35)}else if(name==="start"){tone(330,.12,"sine",.04,220);setTimeout(()=>tone(550,.18,"sine",.04,300),100)}else if(name==="over"){tone(330,.25,"triangle",.045,-120);setTimeout(()=>tone(220,.4,"triangle",.04,-100),180)}}
  function startMusic(){stopMusic();if(!soundOn)return;musicTimer=setInterval(()=>{if(state!=="playing")return;const notes=[110,164.81,220,164.81,130.81,196,261.63,196];tone(notes[musicStep%notes.length],.22,"triangle",.012);musicStep++},330)}
  function stopMusic(){if(musicTimer)clearInterval(musicTimer);musicTimer=null}
  function reset(){score=0;lives=3;elapsed=0;spawn=0;orbSpawn=1.5;hazards=[];orbs=[];particles=[];player={x:W/2,y:H-78,r:17,speed:430,invuln:0};updateHud()}
  function updateHud(){scoreEl.textContent=String(Math.floor(score)).padStart(4,"0");livesEl.textContent="◆ ".repeat(lives).trim()||"—"}
  function begin(){audio();reset();state="playing";overlay.classList.add("hidden");sfx("start");startMusic();last=performance.now();requestAnimationFrame(loop)}
  function end(){state="over";stopMusic();sfx("over");if(score>best){best=Math.floor(score);localStorage.setItem("neonOrbitBest",best);bestEl.textContent=String(best).padStart(4,"0")}
    $("overlayEyebrow").textContent="RUN COMPLETE";$("overlayTitle").textContent="Orbit ended."; $("overlayText").textContent=`You scored ${Math.floor(score)} points. ${score>=best?"New best — stellar work!":"One more run?"}`;$("startBtn").innerHTML='Play again <span>↻</span>';overlay.classList.remove("hidden")}
  function burst(x,y,color,n=12){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=40+Math.random()*190;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.45,max:.8,r:1+Math.random()*3,color})}}
  function spawnHazard(){const size=13+Math.random()*13;hazards.push({x:30+Math.random()*(W-60),y:-35,r:size,vy:180+Math.random()*100+elapsed*5,rot:Math.random()*6,spin:(Math.random()-.5)*3})}
  function spawnOrb(){orbs.push({x:30+Math.random()*(W-60),y:-20,r:9,vy:145+elapsed*3,p:Math.random()*6})}
  function move(dt){if(keys.left)player.x-=player.speed*dt;if(keys.right)player.x+=player.speed*dt;if(pointerX!==null)player.x+=(pointerX-player.x)*Math.min(1,dt*12);player.x=Math.max(25,Math.min(W-25,player.x));if(player.invuln>0)player.invuln-=dt;
    elapsed+=dt;score+=dt*3;spawn+=dt;orbSpawn+=dt;const interval=Math.max(.34,1.05-elapsed*.012);if(spawn>interval){spawn=0;spawnHazard()}if(orbSpawn>5.2){orbSpawn=0;spawnOrb()}
    hazards.forEach(h=>{h.y+=h.vy*dt;h.rot+=h.spin*dt;if(player.invuln<=0&&Math.hypot(h.x-player.x,h.y-player.y)<h.r+12){h.dead=true;lives--;player.invuln=1.15;burst(player.x,player.y,"#ff668f",20);sfx("hit");updateHud();if(lives<=0)end()}});
    orbs.forEach(o=>{o.y+=o.vy*dt;o.p+=dt*5;if(Math.hypot(o.x-player.x,o.y-player.y)<o.r+17){o.dead=true;score+=75;burst(o.x,o.y,"#63f5ef",14);sfx("collect");toast("+75 ENERGY");updateHud()}});
    hazards=hazards.filter(h=>!h.dead&&h.y<H+50);orbs=orbs.filter(o=>!o.dead&&o.y<H+30);
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.98;p.vy*=.98;p.life-=dt});particles=particles.filter(p=>p.life>0);
    stars.forEach(s=>{s.y+=s.s*(35+elapsed*.3)*dt;if(s.y>H){s.y=0;s.x=Math.random()*W}});
    updateHud()}
  let toastTimer;function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),700)}
  function draw(){ctx.clearRect(0,0,W,H);const g=ctx.createRadialGradient(W/2,H*.4,10,W/2,H*.4,570);g.addColorStop(0,"#14234a");g.addColorStop(1,"#070b1b");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    stars.forEach(s=>{ctx.globalAlpha=s.a;ctx.fillStyle="#b8d5ff";ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
    ctx.strokeStyle="#7f9fff12";ctx.lineWidth=1;for(let y=60;y<H;y+=70){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    // Perspective flight-lane grid for a dimensional, cockpit-like arcade look.
    ctx.save();ctx.strokeStyle="#63f5ef16";ctx.lineWidth=1;
    for(let i=-9;i<=9;i++){ctx.beginPath();ctx.moveTo(W/2+i*8,H*.43);ctx.lineTo(W/2+i*62,H);ctx.stroke()}
    for(let j=0;j<8;j++){const yy=H*.45+Math.pow(j/7,1.7)*H*.55;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(W,yy);ctx.stroke()}
    ctx.restore();
    orbs.forEach(o=>{ctx.save();ctx.translate(o.x,o.y);ctx.shadowBlur=22;ctx.shadowColor="#63f5ef";ctx.fillStyle="#63f5ef";ctx.beginPath();ctx.arc(0,0,o.r+Math.sin(o.p)*1.5,0,Math.PI*2);ctx.fill();ctx.fillStyle="#eaffff";ctx.beginPath();ctx.arc(-2,-2,3,0,Math.PI*2);ctx.fill();ctx.restore()});
    hazards.forEach(h=>{ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.rot);ctx.shadowBlur=17;ctx.shadowColor="#ff4e7d";ctx.fillStyle="#ff527e";ctx.beginPath();ctx.moveTo(0,-h.r*1.4);ctx.lineTo(h.r*.8,-h.r*.15);ctx.lineTo(h.r*1.05,h.r);ctx.lineTo(-h.r*.65,h.r*.75);ctx.lineTo(-h.r,-h.r*.25);ctx.closePath();ctx.fill();ctx.strokeStyle="#ffd0dc";ctx.globalAlpha=.65;ctx.stroke();ctx.restore()});
    particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/.8);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
    if(player){ctx.save();ctx.translate(player.x,player.y);if(player.invuln>0&&Math.floor(performance.now()/80)%2===0)ctx.globalAlpha=.35;
    // Layered metallic hull, raised cockpit and glowing engine exhaust create a faux-3D ship.
    ctx.shadowBlur=26;ctx.shadowColor="#63f5ef";
    const flame=12+Math.random()*10;ctx.fillStyle="#ff9b58";ctx.beginPath();ctx.moveTo(-5,12);ctx.lineTo(0,12+flame);ctx.lineTo(5,12);ctx.closePath();ctx.fill();
    ctx.fillStyle="#4bd9e7";ctx.beginPath();ctx.moveTo(0,-25);ctx.lineTo(21,17);ctx.lineTo(5,12);ctx.lineTo(0,17);ctx.lineTo(-5,12);ctx.lineTo(-21,17);ctx.closePath();ctx.fill();
    ctx.fillStyle="#b8ffff";ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(5,11);ctx.lineTo(0,15);ctx.lineTo(-5,11);ctx.closePath();ctx.fill();
    ctx.fillStyle="#244f82";ctx.beginPath();ctx.moveTo(-5,-1);ctx.lineTo(0,-17);ctx.lineTo(5,-1);ctx.lineTo(3,7);ctx.lineTo(-3,7);ctx.closePath();ctx.fill();
    ctx.fillStyle="#eaffff";ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(0,-6,2.6,6,0,0,Math.PI*2);ctx.fill();ctx.restore()}
    ctx.globalAlpha=1}
  function loop(now){if(state!=="playing")return;const dt=Math.min(.032,(now-last)/1000||0);last=now;move(dt);draw();if(state==="playing")requestAnimationFrame(loop)}
  function setKey(e,v){if(["ArrowLeft","ArrowRight","a","d","A","D"].includes(e.key))e.preventDefault();if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a")keys.left=v;if(e.key==="ArrowRight"||e.key.toLowerCase()==="d")keys.right=v;if(v&&e.key===" "&&state!=="playing")begin()}
  window.addEventListener("keydown",e=>setKey(e,true));window.addEventListener("keyup",e=>setKey(e,false));window.addEventListener("blur",()=>{keys.left=keys.right=false});
  function bindHold(id,dir){const el=$(id);el.addEventListener("pointerdown",e=>{e.preventDefault();keys[dir]=true;el.setPointerCapture(e.pointerId)});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>el.addEventListener(ev,()=>keys[dir]=false))}
  bindHold("leftBtn","left");bindHold("rightBtn","right");
  canvas.addEventListener("pointerdown",e=>{if(state!=="playing")return;const r=canvas.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width*W;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener("pointermove",e=>{if(state!=="playing"||e.buttons===0)return;const r=canvas.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width*W});
  ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>canvas.addEventListener(ev,()=>pointerX=null));
  $("startBtn").addEventListener("click",begin);
  $("soundBtn").addEventListener("click",()=>{soundOn=!soundOn;$("soundBtn").innerHTML=soundOn?'♫ <span>Sound On</span>':'♫ <span>Sound Off</span>';if(!soundOn)stopMusic();else if(state==="playing"){audio();startMusic();tone(520,.12)}});
  $("helpBtn").addEventListener("click",()=>$("helpDialog").showModal());$("closeHelp").addEventListener("click",()=>$("helpDialog").close());$("gotItBtn").addEventListener("click",()=>$("helpDialog").close());
  reset();draw();
})();