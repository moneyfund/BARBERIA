// Front-facing version of the original FERRO glass atomizer.
export function sprayBottle(){
 return `<svg viewBox="0 0 204 340" class="atomizer" aria-hidden="true">
 <defs>
  <linearGradient id="metal">
   <stop stop-color="#684c2e"/><stop offset=".14" stop-color="#dab477"/><stop offset=".28" stop-color="#fff4d5"/>
   <stop offset=".48" stop-color="#aa7941"/><stop offset=".7" stop-color="#68431d"/><stop offset=".88" stop-color="#e8c58c"/><stop offset="1" stop-color="#9a7545"/>
  </linearGradient>
  <linearGradient id="lacquer"><stop stop-color="#061912"/><stop offset=".09" stop-color="#4e8270"/><stop offset=".2" stop-color="#2c594c"/><stop offset=".38" stop-color="#174135"/><stop offset=".76" stop-color="#091e1a"/><stop offset=".92" stop-color="#0d2b24"/><stop offset="1" stop-color="#598075"/></linearGradient>
  <radialGradient id="nozzle" cx=".35" cy=".29" r=".72"><stop stop-color="#fef5cf"/><stop offset=".32" stop-color="#e7c083"/><stop offset=".66" stop-color="#9d7541"/><stop offset=".88" stop-color="#614326"/><stop offset="1" stop-color="#d2ae6a"/></radialGradient>
  <radialGradient id="bore"><stop stop-color="#060d0b"/><stop offset=".63" stop-color="#131d18"/><stop offset=".77" stop-color="#654f34"/><stop offset="1" stop-color="#24190d"/></radialGradient>
  <linearGradient id="trigger" x1="0" x2="1" y2=".2"><stop stop-color="#050e0b"/><stop offset=".35" stop-color="#426155"/><stop offset=".65" stop-color="#112c23"/><stop offset="1" stop-color="#06110d"/></linearGradient>
  <linearGradient id="reflection" x2="0" y2="1"><stop stop-color="#effffb" stop-opacity=".65"/><stop offset=".94" stop-color="#e7fff9" stop-opacity=".04"/></linearGradient>
  <pattern id="grip" width="5" height="6" patternUnits="userSpaceOnUse"><path stroke="#09150e" stroke-opacity=".7" d="M1 0v6"/></pattern>
 </defs>
 <g stroke-linejoin="round">
  <path d="M64 116h76v25c0 24 40 31 40 70v86q0 31-31 31H55q-31 0-31-31v-86c0-39 40-46 40-70z" fill="url(#lacquer)" stroke="#80a99a" stroke-width="1.6"/>
  <path d="M78 125v22c0 26-34 31-34 63v82q0 22 10 27" fill="none" stroke="url(#reflection)" stroke-width="12"/>
  <path d="M69 146C69 169 34 180 34 211v81q0 25 23 28h88" stroke="#cbe6d8" stroke-opacity=".44" stroke-width="1.8" fill="none"/>
  <rect x="57" y="94" width="90" height="38" rx="10" fill="url(#lacquer)" stroke="#c7b07e"/>
  <rect x="59" y="98" width="86" height="30" rx="8" fill="url(#grip)"/>
  <rect x="62" y="129" width="80" height="5" rx="2" fill="url(#metal)"/>
  <path d="M72 96V66h60v30" fill="url(#lacquer)" stroke="#809c91"/>
  <g class="spray-trigger front-trigger">
    <path d="M86 72h32l-7 54q-7 11-16 0z" fill="url(#trigger)" stroke="#6a8b7b"/>
    <path d="M94 85l5 34" stroke="#c0decf" stroke-opacity=".5" stroke-width="2"/>
  </g>
  <path d="M65 22Q102 4 139 22l5 40q-1 15-13 23H73Q61 77 60 62z" fill="url(#trigger)" stroke="#759488"/>
  <ellipse cx="102" cy="47" rx="44" ry="43" fill="url(#metal)" stroke="#ac9060"/>
  <ellipse cx="102" cy="47" rx="36" ry="35" fill="url(#nozzle)" stroke="#f0d7a3" stroke-width="2"/>
  <ellipse cx="102" cy="47" rx="22" ry="21" fill="url(#metal)" stroke="#79552b"/>
  <ellipse cx="102" cy="47" rx="9" ry="9" fill="url(#bore)" stroke="#f5d7a2" stroke-width="1.2"/>
  <ellipse cx="102" cy="47" rx="3.3" ry="3.3" fill="#090e0d"/>
  <path d="M72 23Q89 7 111 14" stroke="#fff5cf" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M24 208H180M24 292H180" stroke="url(#metal)" stroke-width="2"/>
  <path d="M24 213H180M24 287H180" stroke="url(#metal)" stroke-width=".8"/>
  <g transform="translate(77 216) scale(1.12)" fill="#f6d59b"><path d="M10 9h28l-5 6H10zm0 10h20l-5 6H17v6l-7 6zM21 35l6-7h7l-6 7z"/></g>
  <text x="102" y="276" text-anchor="middle" fill="#f9dfa7" font-family="Manrope, sans-serif" font-size="14" font-weight="800" letter-spacing="4">FERRO</text>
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

// A forward-facing projection of droplets, followed by a wet advancing edge.
// The canvas is a temporary cover; the real web page stays underneath it.
export function liquidReveal(curtain,reduced,done,short=false){
 if(!curtain||reduced.matches){curtain?.remove();done();return}
 const layer=document.createElement('canvas');
 layer.className='liquid-reveal';layer.setAttribute('aria-hidden','true');
 const ctx=layer.getContext('2d');
 if(!ctx){curtain.remove();done();return}
 const width=innerWidth,height=innerHeight,dpr=Math.min(devicePixelRatio||1,1.5);
 layer.width=Math.round(width*dpr);layer.height=Math.round(height*dpr);
 document.body.append(layer);
 const nozzle=curtain.querySelector('.atomizer')?.getBoundingClientRect();
 const ox=nozzle?nozzle.left+nozzle.width*.5:width*.5;
 const oy=nozzle?nozzle.top+nozzle.height*47/340:height*.3;
 const bead=waterSprite(),streak=waterSprite(true);
 const rand=(a,b)=>a+Math.random()*(b-a),clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>x*x*(3-2*x),max=Math.max(width,height);
 const speed=short?1.22:1;
 const particles=Array.from({length:width<700?235:345},(_,i)=>{
  const angle=rand(0,Math.PI*2),distance=Math.sqrt(rand(.06,1.7));
  const dx=Math.cos(angle)*distance*width*.83,dy=Math.sin(angle)*distance*height*.83;
  return {x:dx,y:dy,delay:rand(.035,.19)+(i%5===0?.10:0),dur:rand(.32,.56),r:rand(.8,4.7),big:rand(10,36),rot:angle,alpha:rand(.50,1)};
 });
 const channels=Array.from({length:width<700?13:23},(_,i)=>({x:(i+rand(-.3,.3))/(width<700?12:22)*width,w:rand(.018,.052)*width,depth:rand(.08,.28)*height}));
 const splats=Array.from({length:width<700?17:29},()=>({x:rand(-.08,1.08)*width,y:rand(.15,1.06)*height,r:rand(.055,.165)*max,delay:rand(.0,.34),stretch:rand(1.1,2.1),phase:rand(0,Math.PI*2)}));
 const onLens=Array.from({length:width<700?42:75},()=>({x:rand(0,width),y:rand(-.08,1.05)*height,r:rand(9,44),fall:rand(.07,.55)*height,alpha:rand(.52,.96),stretch:rand(1.1,2.1)}));
 const wash=ctx.createLinearGradient(0,0,width*.7,height);
 wash.addColorStop(0,'#244b43');wash.addColorStop(.35,'#092c27');wash.addColorStop(.73,'#12463b');wash.addColorStop(1,'#081d18');
 let frame=0,opened=false,finished=false;
 const start=performance.now();
 curtain.classList.add('fire-spray');
 function finish(){
  if(finished)return;finished=true;cancelAnimationFrame(frame);clearTimeout(timeout);
  document.removeEventListener('visibilitychange',visibility);
  reduced.removeEventListener('change',visibility);
  window.removeEventListener('resize',finish);
  layer.remove();curtain.remove();done();
 }
 const timeout=setTimeout(finish,3000);
 function visibility(){if(document.hidden||reduced.matches)finish()}
 document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',visibility);
 window.addEventListener('resize',finish,{once:true});
 function glow(x,y,r,alpha){
  if(r<1||alpha<=0)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(225,253,255,'+alpha*.85+')');
  g.addColorStop(.3,'rgba(174,230,231,'+alpha*.30+')');g.addColorStop(1,'rgba(213,251,246,0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function front(x,p){
  let y=(-.20+p*1.49)*height;
  const amp=Math.sin(Math.PI*clamp(p))*height*.055;
  y+=amp*(Math.sin(x/width*19+p*3)+.45*Math.sin(x/width*47-p*4)+.22*Math.cos(x/width*91));
  for(const c of channels)y+=c.depth*Math.sin(Math.PI*clamp(p))*Math.exp(-Math.pow((x-c.x)/c.w,2));
  return y;
 }
 function puddle(s,r,y,startAngle=0,endAngle=Math.PI*2){
  ctx.beginPath();
  for(let i=0;i<=32;i++){
   const angle=startAngle+(endAngle-startAngle)*i/32;
   const wobble=1+.11*Math.sin(angle*3+s.phase)+.06*Math.cos(angle*5-s.phase);
   const x=s.x+Math.cos(angle)*r*wobble;
   const v=y+Math.sin(angle)*r*s.stretch*wobble;
   if(i===0)ctx.moveTo(x,v);else ctx.lineTo(x,v);
  }
  if(endAngle-startAngle>6)ctx.closePath();
 }
 function draw(now){
  const t=(now-start)/1000*speed;
  if(t>2.03){finish();return}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,width,height);
  // Spray rushing towards the viewpoint. Perspective accelerates its spread.
  if(t<.86){
   const mist=clamp((t-.06)/.56),flash=Math.sin(Math.PI*clamp((t-.13)/.76));
   glow(ox,oy,max*(.045+mist*.94),flash*.85);
   glow(ox,oy,max*(.02+mist*.47),flash*.45);
  }
  const p=clamp((t-.57)/1.42);
  if(t>=.43){
   const ink=clamp((t-.43)/.15);
   ctx.globalAlpha=ink;
   // The color melts from the glass, with irregular menisci and rivulets.
   ctx.fillStyle=wash;
   ctx.beginPath();ctx.moveTo(0,front(0,p));
   for(let x=4;x<=width+4;x+=4)ctx.lineTo(Math.min(x,width),front(Math.min(x,width),p));
   ctx.lineTo(width,height+3);ctx.lineTo(0,height+3);ctx.closePath();ctx.fill();
   if(t>=.57&&!opened){opened=true;curtain.style.visibility='hidden';document.documentElement.classList.add('ready')}
   if(opened){
    ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-out';
    for(const s of splats){
     const k=ease(clamp((p-s.delay)/.48));if(k<=0)continue;
     const r=s.r*k*(1+p*.65),y=s.y+height*.17*p*p;
     puddle(s,r,y);ctx.fill();
    }
    ctx.globalCompositeOperation='source-over';
    // A thin curved reflection traces the wet edge of the falling film.
    ctx.globalAlpha=Math.sin(Math.PI*p)*.85;
    ctx.strokeStyle='#d9fff3';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(0,front(0,p));
    for(let x=4;x<=width+4;x+=4)ctx.lineTo(Math.min(x,width),front(Math.min(x,width),p));
    ctx.stroke();
    ctx.globalAlpha=Math.sin(Math.PI*p)*.27;ctx.strokeStyle='#74cfc2';ctx.lineWidth=13;ctx.stroke();
    for(const s of splats){
     const k=ease(clamp((p-s.delay)/.48));if(k<=0)continue;
     const r=s.r*k*(1+p*.65),y=s.y+height*.17*p*p;if(y-r*s.stretch<front(s.x,p)+4)continue;
     ctx.globalAlpha=.56*(1-p);
     ctx.strokeStyle='#d5fff8';ctx.lineWidth=1.3;puddle(s,r,y,Math.PI*1.06,Math.PI*1.78);ctx.stroke();
    }
   }
  }
  // Near-camera splash: irregular expanding droplets and sliding lens beads.
  ctx.globalAlpha=1;
  for(const d of particles){
   const k=(t-d.delay)/d.dur;
   if(k<0||k>1.24)continue;
   const z=Math.min(1,k),projected=z*z*.85+z*.15;
   const x=ox+d.x*projected,y=oy+d.y*projected+height*.04*z*z;
   const r=d.r+(d.big-d.r)*Math.pow(z,2.6);
   ctx.globalAlpha=d.alpha*clamp(k/.13)*clamp((1.24-k)/.22);
   ctx.drawImage(bead,x-r/2,y-r*.59,r,r*1.18);
  }
  if(t>.32){
   const k=clamp((t-.32)/1.7);
   for(const d of onLens){
    const yy=d.y+d.fall*k*k;
    const alpha=clamp((t-.32)*8)*(1-ease(clamp((k-.47)/.53)))*d.alpha;
    ctx.globalAlpha=alpha;
    const r=d.r*(.76+.24*k);
    const trailHeight=r*(d.stretch+1.7*k);
    ctx.drawImage(k>.36?streak:bead,d.x-r/2,yy-trailHeight*.65,r,trailHeight);
   }
  }
  ctx.globalAlpha=1;frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);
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
