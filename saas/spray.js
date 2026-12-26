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

// Short, irregular passes of water across the two public surfaces only.
export function ambientSpray(reduced){
 const layer=document.createElement('div');
 layer.className='passing-water';
 layer.setAttribute('aria-hidden','true');
 document.body.append(layer);
 const random=(min,max)=>min+Math.random()*(max-min);
 let timer;
 function pass(){
  const width=innerWidth,height=innerHeight,small=width<700;
  const direction=Math.random()>.5?1:-1;
  const y=random(.12,.69)*height;
  const rise=random(-.27,.08)*height;
  const total=small?6:10;
  for(let n=0;n<total;n++){
   const drop=document.createElement('i');
   const radius=n===0?random(9,14):random(2,8);
   const size=small?radius*.83:radius;
   drop.style.width=size+'px';
   const spread=random(-1,1)*(small?65:145);
   const distance=random(.76,1.24)*width;
   const fall=random(44,140);
   const path=t=>{
    const x=(direction===1?0:width)+direction*(distance*t-18);
    const top=y+(rise+spread)*t+fall*t*t;
    return 'translate3d('+x+'px,'+top+'px,0) scale('+(1-t*.45)+')';
   };
   const alpha=random(.42,.86);
   layer.append(drop);
   const movement=drop.animate([
    {transform:path(0),opacity:0},
    {transform:path(.22),opacity:alpha,offset:.16},
    {transform:path(.56),opacity:alpha*.82,offset:.45},
    {transform:path(.83),opacity:alpha*.52,offset:.75},
    {transform:path(1),opacity:0}
   ],{duration:random(1900,3350),delay:random(0,490),fill:'both'});
   movement.onfinish=()=>drop.remove();
  }
  timer=setTimeout(pass,random(6200,12200));
 }
 function reset(){
  clearTimeout(timer);
  layer.replaceChildren();
  if(!reduced.matches&&!document.hidden&&!document.body.classList.contains('modal-on'))
   timer=setTimeout(pass,random(1200,2400));
 }
 reduced.addEventListener('change',reset);
 document.addEventListener('visibilitychange',reset);
 new MutationObserver(reset).observe(document.body,{attributes:true,attributeFilter:['class']});
 reset();
}
