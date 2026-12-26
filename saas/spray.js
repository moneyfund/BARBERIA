// Coordinates are in the bottle's viewBox. The nozzle ends at (194, 47).
function plume(){
 let specks='',fog='';
 for(let j=0;j<300;j++){
  const t=Math.random(), d=14+Math.pow(t,1.16)*520;
  const slope=(Math.random()+Math.random()-1)*.59-.125;
  const r=.55+Math.random()**3*2.3;
  if(j%6===0){
   const w=d*.4,h=d*(.09+Math.random()*.18);
   fog+=`<ellipse cx="${d.toFixed(1)}" cy="${(slope*d*.78).toFixed(1)}" rx="${w.toFixed(1)}" ry="${h.toFixed(1)}"/>`;
  }
  specks+=`<ellipse cx="${d.toFixed(1)}" cy="${(slope*d).toFixed(1)}" rx="${(r*(2-t)).toFixed(1)}" ry="${r.toFixed(1)}" opacity="${(.3+Math.random()*.7).toFixed(2)}"/>`;
 }
 return `<g id="spout-jet" fill="#efffff">
  <g fill="url(#mist-core)">${fog}</g>
  <ellipse cx="66" cy="-7" rx="66" ry="12" fill="url(#mist-light)" transform="rotate(-1)"/>
  <path fill="none" stroke="#eaffff" opacity=".73" d="m0 0 42-8M0 0l67-6M0 0l21 5"/>
  ${specks}</g>`;
}

export function sprayBottle(){
 return `<svg viewBox="0 0 204 340" class="atomizer" aria-hidden="true">
 <defs>
  <linearGradient id="metal">
   <stop stop-color="#75522f"/><stop offset=".12" stop-color="#f2d099"/><stop offset=".24" stop-color="#fff5d6"/>
   <stop offset=".38" stop-color="#e2bb7c"/><stop offset=".64" stop-color="#80532a"/><stop offset=".82" stop-color="#bc945d"/><stop offset="1" stop-color="#ffe0a9"/>
  </linearGradient>
  <linearGradient id="lacquer">
   <stop stop-color="#071410"/><stop offset=".07" stop-color="#284f43"/><stop offset=".19" stop-color="#427263"/>
   <stop offset=".34" stop-color="#1d4237"/><stop offset=".71" stop-color="#061b17"/><stop offset=".93" stop-color="#04110f"/><stop offset="1" stop-color="#446c5e"/>
  </linearGradient>
  <linearGradient id="handle" x2=".15" y2="1">
   <stop stop-color="#55786c"/><stop offset=".12" stop-color="#213d33"/><stop offset=".55" stop-color="#0a1915"/><stop offset="1" stop-color="#030e0b"/>
  </linearGradient>
  <radialGradient id="mist-light"><stop stop-color="#e0f8ff" stop-opacity=".65"/><stop offset="1" stop-color="#d6edff" stop-opacity="0"/></radialGradient>
  <radialGradient id="mist-core"><stop stop-color="#eaffff" stop-opacity=".19"/><stop offset="1" stop-color="#d4faff" stop-opacity="0"/></radialGradient>
  <linearGradient id="reflection" x2="0" y2="1"><stop stop-color="#effffb" stop-opacity=".6"/><stop offset=".94" stop-color="#e7fff9" stop-opacity=".04"/></linearGradient>
  <pattern id="grip" width="4" height="5" patternUnits="userSpaceOnUse"><path stroke="#000" stroke-opacity=".53" d="M1 0v5"/></pattern>
  ${plume()}
 </defs>
 <g transform="translate(194 47)">
  <g class="spray-cloud">
   <ellipse cx="238" cy="-26" rx="221" ry="69" fill="url(#mist-light)" transform="rotate(-6)"/>
   <ellipse cx="347" cy="42" rx="243" ry="90" fill="url(#mist-light)"/>
  </g>
  <use class="spray-burst" href="#spout-jet"/>
  <use class="spray-burst echo" href="#spout-jet"/>
 </g>
 <g class="spray-trigger">
  <path d="M132 51c-1 31 8 53 35 74 5 4 10-1 6-6-13-17-19-40-18-66z" fill="url(#metal)" stroke="#fee3b580"/>
  <path d="M138 67q2 29 30 54" stroke="#5c4429" stroke-width="2" fill="none"/>
 </g>
 <g stroke-linejoin="round">
  <path d="M5 38 Q24 11 86 17L155 26Q168 28 168 40V55Q168 62 159 62H129Q113 64 101 90L56 89 49 64Q44 47 8 48Z" fill="url(#handle)" stroke="#9fbdb5" stroke-width="1.5"/>
  <path d="M10 37Q38 13 87 20L156 29M22 44l25-1Q73 42 79 74" stroke="#fdedc0" stroke-width="1.4" opacity=".62" fill="none"/>
  <path d="M55 87h47v13H55z" fill="url(#metal)"/>
  <rect x="163" y="32" width="26" height="29" rx="4" fill="url(#metal)"/>
  <rect x="165" y="33" width="21" height="27" fill="url(#grip)"/>
  <rect x="188" y="37" width="6" height="19" rx="2" fill="#263d33" stroke="#ebd2ab"/>
  <path d="M49 116H108V140C108 165 143 166 143 202V300Q143 324 120 325H37Q14 324 14 300V202C14 166 49 165 49 140Z" fill="url(#lacquer)" stroke="#89a99d" stroke-width="1.5"/>
  <path d="M64 120V142C64 172 37 172 37 204V293Q37 310 44 315" stroke="url(#reflection)" stroke-width="12" fill="none"/>
  <path d="M54 146C54 164 21 176 21 202V297Q21 317 38 318H122" stroke="#eefff7" stroke-opacity=".42" stroke-width="1.7" fill="none"/>
  <rect x="42" y="97" width="73" height="25" rx="6" fill="url(#lacquer)" stroke="#d6be8b"/>
  <rect x="43" y="99" width="71" height="21" fill="url(#grip)"/>
  <rect x="45" y="122" width="67" height="5" rx="2" fill="url(#metal)"/>
  <path d="M15 203H142M15 291H142" stroke="url(#metal)" stroke-width="2"/>
  <path d="M15 209H142M15 285H142" stroke="url(#metal)" stroke-width=".9"/>
  <g transform="translate(56 213) scale(1.1)" fill="#f6d59b"><path d="M10 9h28l-5 6H10zm0 10h20l-5 6H17v6l-7 6zM21 35l6-7h7l-6 7z"/></g>
  <text x="80" y="274" text-anchor="middle" fill="#f9dfa7" font-family="Manrope, sans-serif" font-size="13" font-weight="800" letter-spacing="3">FERRO</text>
 </g></svg>`;
}

// Paint each droplet once. The dark refraction and bright specular reflection
// stay visible on both cream backgrounds and dark photographs.
function waterSprite(streak=false){
 const c=document.createElement('canvas');
 c.width=64;c.height=streak?128:76;
 const ctx=c.getContext('2d'),h=c.height;
 ctx.translate(32,h*.5);
 ctx.beginPath();
 if(streak){
  ctx.moveTo(0,-h*.48);ctx.bezierCurveTo(5,-h*.18,13,h*.18,12,h*.36);
  ctx.bezierCurveTo(10,h*.49,-10,h*.49,-12,h*.36);
  ctx.bezierCurveTo(-13,h*.18,-5,-h*.18,0,-h*.48);
 }else{
  ctx.moveTo(-2,-31);ctx.bezierCurveTo(16,-33,29,-18,28,3);
  ctx.bezierCurveTo(28,24,16,34,-3,34);
  ctx.bezierCurveTo(-23,32,-29,16,-27,-5);
  ctx.bezierCurveTo(-24,-21,-10,-32,-2,-31);
 }
 ctx.closePath();
 const fill=ctx.createRadialGradient(-8,-h*.19,1,2,h*.19,h*.49);
 fill.addColorStop(0,'rgba(232,251,255,.78)');
 fill.addColorStop(.27,'rgba(179,216,226,.16)');
 fill.addColorStop(.6,'rgba(91,136,145,.12)');
 fill.addColorStop(.84,'rgba(26,52,54,.62)');
 fill.addColorStop(.94,'rgba(195,232,235,.72)');
 fill.addColorStop(1,'rgba(22,58,62,.65)');
 ctx.fillStyle=fill;ctx.fill();
 ctx.lineWidth=streak?2:2.6;ctx.strokeStyle='rgba(29,63,67,.69)';ctx.stroke();
 ctx.save();ctx.clip();
 const glint=ctx.createRadialGradient(-9,-h*.22,1,-9,-h*.22,streak?13:17);
 glint.addColorStop(0,'rgba(255,255,255,1)');
 glint.addColorStop(.34,'rgba(238,255,255,.88)');
 glint.addColorStop(1,'rgba(239,255,255,0)');
 ctx.fillStyle=glint;ctx.fillRect(-32,-h*.5,64,h);
 ctx.beginPath();ctx.ellipse(10,h*.29,streak?4:12,3,-.3,0,Math.PI*2);
 ctx.fillStyle='rgba(247,255,255,.79)';ctx.fill();
 ctx.restore();
 return c;
}

// One viewport-sized canvas follows the visitor anywhere on the public page.
// Bounded overlapping spray jets plus a continuous field of travelling drops.
export function ambientSpray(reduced){
 if(document.querySelector('.passing-water'))return;
 const layer=document.createElement('canvas');
 layer.className='passing-water';
 layer.setAttribute('aria-hidden','true');
 const ctx=layer.getContext('2d');
 if(!ctx)return;
 const bead=waterSprite(),trail=waterSprite(true);
 document.body.append(layer);
 const random=(min,max)=>min+Math.random()*(max-min);
 let width=0,height=0,dpr=1,cap=0,mobile=false;
 let particles=[],frame=0,last=0,nextBurst=0,nextDrift=0,direction=1;
 const enabled=()=>!reduced.matches&&!document.hidden&&!document.body.classList.contains('modal-on');
 function resize(){
  width=innerWidth;height=innerHeight;mobile=width<700;
  dpr=Math.min(devicePixelRatio||1,1.5);
  layer.width=Math.round(width*dpr);layer.height=Math.round(height*dpr);
  cap=mobile?145:265;
  particles=particles.slice(-cap);
 }
 function push(p){if(particles.length<cap)particles.push(p)}
 function makeDrop(dir,y,spread,seed=false){
  const depth=Math.random();
  const size=depth<.14?random(15,29):depth<.59?random(5.5,13):random(2.8,6);
  const speed=width*random(.30,.74);
  const life=(width+100)/speed;
  const x=dir>0?-45:width+45;
  const age=seed?random(.2,life*.90):0;
  const vx=dir*speed,vy=random(-65,130)+spread*random(.45,1.1),g=random(20,66);
  push({x:x+vx*age,y:y+vy*age+g*age*age/2,vx,vy:vy+g*age,g,
   age,life,size,alpha:random(.72,1),streak:depth>.60&&Math.random()<.50,
   angle:random(-.7,.7),spin:random(-.8,.8)});
 }
 function burst(seed=false){
  direction=Math.random()<.5?1:-1;
  const y=random(.09,.80)*height;
  const spread=height*.24;
  const count=mobile?40:76;
  for(let i=0;i<count;i++){
   makeDrop(direction,y+random(-height*.12,height*.12),random(-spread,spread),seed);
  }
 }
 function seed(){
  particles=[];
  burst(true);burst(true);
  for(let i=0;i<(mobile?22:48);i++){
   makeDrop(Math.random()<.5?1:-1,random(-.12,.84)*height,random(-50,70),true);
  }
 }
 function draw(now){
  if(!enabled()){stop();return}
  const dt=Math.min((now-last)/1000,.05);last=now;
  if(now>=nextBurst){
   burst();nextBurst=now+random(650,1050);
  }
  if(now>=nextDrift){
   for(let i=0;i<(mobile?4:8);i++){
    makeDrop(Math.random()<.5?1:-1,random(-.13,.88)*height,random(-80,60));
   }
   nextDrift=now+random(75,140);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];
   p.age+=dt;p.x+=p.vx*dt;p.vy+=p.g*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;
   if(p.age>=p.life||p.y>height+55||p.y<-height||p.x>width+60||p.x<-60){
    particles[i]=particles.at(-1);particles.pop();continue;
   }
   const fade=Math.min(1,p.age/.16,(p.life-p.age)/.32);
   ctx.globalAlpha=p.alpha*Math.max(0,fade);
   const sprite=p.streak?trail:bead;
   const tall=p.streak?p.size*3.1:p.size*1.19;
   ctx.setTransform(dpr,0,0,dpr,p.x*dpr,p.y*dpr);
   ctx.rotate(p.streak?Math.atan2(p.vy,p.vx)-Math.PI/2:p.angle);
   ctx.drawImage(sprite,-p.size/2,-tall/2,p.size,tall);
  }
  ctx.globalAlpha=1;frame=requestAnimationFrame(draw);
 }
 function stop(){
  cancelAnimationFrame(frame);frame=0;particles=[];
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,layer.width,layer.height);
 }
 function sync(){
  if(!enabled()){stop();return}
  if(frame)return;
  resize();seed();
  last=performance.now();nextBurst=last+200;nextDrift=last;
  frame=requestAnimationFrame(draw);
 }
 reduced.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',sync);
 window.addEventListener('resize',resize,{passive:true});
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 sync();
}
