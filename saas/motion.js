import {initGallery} from './gallery.js';
import {sprayBottle,ambientSpray,liquidReveal} from './spray.js';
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
const isPublic=['/','/index','/shop'].includes(entry.replace(/\/$/,'')||'/');
const duration=isPublic?(firstVisit?420:220):180;
const started=performance.now();
if(!reduced.matches&&isPublic){
 curtain.style.setProperty('--beat',duration+'ms');
 $('.vapor',curtain).innerHTML=sprayBottle();
 curtain.classList.add('spraying','front-facing');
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
 const targets=$$('.section-intro,.editorial-product-grid article,.editorial-feature-grid article,.pricing-grid article,.bottom-cta,.shop-section-head,.gallery-head,.gallery-track,.gallery-foot,.barber-grid article,.shop-visit>div,.shop-grid');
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
 const complete=()=>{
  document.documentElement.classList.add('ready');
  if(isPublic&&$('.film,.shop-hero')&&!$('.refined-shop.no-water'))ambientSpray(reduced);
 };
 const enter=()=>{
  if(isPublic&&$('.film,.shop-hero')&&!reduced.matches){
   liquidReveal(curtain,reduced,complete,!firstVisit);return;
  }
  document.documentElement.classList.add('ready');
  if(reduced.matches)curtain.remove();else setTimeout(()=>curtain.remove(),760);
  complete();
 };
 setTimeout(enter,reduced.matches?0:Math.max(0,duration-(performance.now()-started)));
 slideshow();
 initGallery(reduced);
 scrollScenes();
 light();
}
