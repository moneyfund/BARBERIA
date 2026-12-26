import {$,$$} from './ui.js';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const curtain=$('#curtain');
const entry=location.pathname.replace(/\.html$/,'')||'/';
let firstVisit=true;
try{
 const key='ferro.intro.'+entry;
 firstVisit=!sessionStorage.getItem(key);
 sessionStorage.setItem(key,'1');
}catch{/* A private tab can still use the site. */}
const duration=firstVisit && (entry==='/'||entry==='/index'||entry==='/shop')?860:180;
if(!reduced.matches){
 curtain.style.setProperty('--beat',duration+'ms');
 // A fan of droplets fades into the photo, once, without an animation loop.
 const spray=$('.vapor',curtain);
 if(duration>500){
  spray.innerHTML=`<svg class="atomizer" viewBox="0 0 76 112" fill="none" stroke="#efdaab" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
   <path d="M21 27V16L8 15 4 9Q19 3 35 4L65 7v10l-23 1-6 9zM65 8h8v8h-8M21 22h16M14 31h28v8H14z"/>
   <path class="trigger" d="M53 18q0 10 10 19-13-4-18-19"/>
   <path d="M17 39c0 16-12 13-12 29v30q0 8 8 8h30q8 0 8-8V68c0-16-12-13-12-29M10 68v26M6 74h44M6 98h44"/>
   <path stroke="none" fill="#efdaab" d="M22 79h15l-3 4H22zm0 6h11l-3 4h-4v2l-4 4z"/>
  </svg>`;
 }
 for(let j=0;j<(duration>500?42:0);j++){
  const dot=document.createElement('i'), distance=12+Math.random()*59;
  dot.style.cssText=`--x:${distance}vmax;--y:${(Math.random()-.5)*distance*1.3}vmax;--t:${Math.random()*duration*.35}ms;--r:${1+Math.random()*3}px`;
  spray.append(dot);
 }
}

function slideshow(){
 const frames=$$('.film-layer img'), notes=$$('.film-status>div');
 let index=0;
 for(const button of $$('[data-shot]'))button.onclick=()=>{
  index=(index+Number(button.dataset.shot)+frames.length)%frames.length;
  frames.forEach((img,i)=>{
   img.classList.toggle('current',i===index);
   notes[i].hidden=i!==index;
  });
 };
}
function scrollScenes(){
 const nav=$('.landing-nav,.shop-nav'),hero=$('.film,.shop-hero');
 if(!nav||!hero)return;
 const links=$$('.landing-nav nav a[href^="#"],.shop-nav nav a[href^="#"],.shop-bottom a[href^="#"]');
 const scenes=$$('main section[id]');
 const targets=$$('.section-intro,.editorial-product-grid article,.editorial-feature-grid article,.pricing-grid article,.bottom-cta,.shop-section-head,.barber-grid article,.shop-visit>div,.shop-grid');
 if('IntersectionObserver' in window && !reduced.matches){
  const observer=new IntersectionObserver(items=>{
   for(const item of items)if(item.isIntersecting){
    item.target.classList.add('onstage');
    observer.unobserve(item.target);
   }
  },{rootMargin:'0px 0px 32px'});
  targets.forEach((el,i)=>{
   el.style.setProperty('--lag',((i%3)*55)+'ms');
   el.classList.add('scene');
   observer.observe(el);
  });
 }
 const product=$('.product-photo-card img'),progress=document.createElement('i');
 progress.className='read-line';
 nav.append(progress);
 let scheduled=false,active='';
 function frame(){
  scheduled=false;
  const y=Math.max(0,scrollY),max=document.documentElement.scrollHeight-innerHeight;
  const rect=hero.getBoundingClientRect();
  let section='#shop-top';
  for(const scene of scenes)if(scene.getBoundingClientRect().top<innerHeight*.38)section='#'+scene.id;
  if(max-y<3&&scenes.length)section='#'+scenes.at(-1).id;
  const photo=product?.parentElement.getBoundingClientRect();
  if(section!==active){
   for(const link of links)if(link.hash===section)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
   active=section;
  }
  nav.classList.toggle('travel',y>30);
  progress.style.transform='scaleX('+(max>0?Math.min(1,y/max):0)+')';
  if(reduced.matches)return;
  if(rect.bottom>0)hero.style.setProperty('--drift',Math.round(y*.22)+'px');
  if(photo&&photo.top<innerHeight&&photo.bottom>0){
   product.style.transform='scale(1.17) translateY('+((photo.top+photo.height/2-innerHeight/2)/(photo.height+innerHeight)*12)+'%)';
  }
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(frame)}}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 if('ResizeObserver' in window)new ResizeObserver(schedule).observe($('#app'));
 frame();
}
function light(){
 if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 for(const el of $$('.film-picker,.product-ops-card,.refined-pricing .price-card')){
  el.addEventListener('pointermove',event=>{
   if(reduced.matches)return;
   const r=el.getBoundingClientRect(),x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;
   el.style.setProperty('--shine-x',x*100+'%');
   el.style.setProperty('--shine-y',y*100+'%');
   el.style.transform=`perspective(1000px) rotateX(${(0.5-y)*4}deg) rotateY(${(x-.5)*5}deg)`;
  });
  el.addEventListener('pointerleave',()=>el.style.removeProperty('transform'));
 }
}
export function reveal(){
 const enter=()=>{
  document.documentElement.classList.add('ready');
  if(reduced.matches)curtain.remove();
  else setTimeout(()=>curtain.remove(),700);
 };
 setTimeout(enter,reduced.matches?0:Math.max(0,duration-performance.now()));
 slideshow();
 scrollScenes();
 light();
}
