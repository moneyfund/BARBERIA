import {$,$$,esc,icon,fmt,img,servicePhoto} from './ui.js';
import {safeImage,pic} from './model.js';

const pauseIcon='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
const playIcon='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 11 7-11 7Z"/></svg>';

export function styleGallery(services,available){
 const list=services.slice(0,8);
 if(list.length<2)return '';
 return `<section class="style-gallery" aria-label="Estilos destacados">
 <div class="container gallery-head"><h2>Encuentra <em>tu estilo.</em></h2><div class="gallery-tools">
 <button type="button" class="gallery-arrow gallery-prev" aria-label="Anterior">${icon('chevron',22)}</button>
 <button type="button" class="gallery-rotation" aria-label="Pausar carrusel" aria-pressed="false">${pauseIcon}</button>
 <button type="button" class="gallery-arrow gallery-next" aria-label="Siguiente">${icon('chevron',22)}</button></div></div>
 <div class="gallery-track" tabindex="0" aria-label="Desliza para explorar los estilos">
 ${list.map(s=>`<article class="gallery-card">${img(safeImage(servicePhoto(s))||pic(7518746,900),s.name,'gallery-image')}
 <div class="gallery-vignette"></div>
 <div class="gallery-caption"><span class="gallery-category">${esc(s.category||'Servicio')}</span><strong>${esc(s.name)}</strong><div class="gallery-meta"><span>${fmt(s.price)}</span><span>${esc(s.duration)} min</span></div></div>
 <button type="button" class="gallery-book" aria-label="Reservar ${esc(s.name)}" data-book="${esc(s.id)}" ${available?'':'disabled'}>${icon('calendar',22)}</button>
 </article>`).join('')}</div>
 <div class="container gallery-foot"><div class="gallery-progress" aria-hidden="true"><i></i></div><a href="#services">Ver todos los servicios ${icon('arrow',16)}</a></div>
 </section>`;
}

export function initGallery(reduced){
 const root=$('.style-gallery');if(!root)return;
 const track=$('.gallery-track',root),cards=$$('.gallery-card',root),toggle=$('.gallery-rotation',root);
 if(!track||cards.length<2)return;
 let paused=reduced.matches,visible=false,hovered=false,timer=0;
 function update(){
  const max=Math.max(0,track.scrollWidth-track.clientWidth);
  const progress=$('.gallery-progress i',root);
  const thumb=track.clientWidth/Math.max(track.clientWidth,track.scrollWidth);
  progress.style.width=(thumb*100)+'%';
  progress.style.transform='translateX('+(max?track.scrollLeft/max*(1-thumb)/thumb*100:0)+'%)';
  root.classList.toggle('gallery-still',max<4);
 }
 function change(delta,manual){
  const max=Math.max(0,track.scrollWidth-track.clientWidth);
  if(max<4)return;
  const step=cards[1].offsetLeft-cards[0].offsetLeft;
  const x=track.scrollLeft;
  const next=delta>0?(x>=max-5?0:Math.min(max,x+step)):(x<=5?max:Math.max(0,x-step));
  track.scrollTo({left:next,behavior:reduced.matches||(!manual&&next===0)?'instant':'smooth'});
 }
 function schedule(){
  clearInterval(timer);timer=0;
  if(!paused&&!reduced.matches&&visible&&!hovered&&!document.hidden&&!document.body.classList.contains('modal-on'))
   timer=setInterval(()=>change(1,false),4600);
 }
 function setPause(value){
  paused=value;toggle.innerHTML=paused?playIcon:pauseIcon;
  toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'Reproducir carrusel':'Pausar carrusel');schedule();
 }
 $('.gallery-next',root).onclick=()=>{setPause(true);change(1,true)};
 $('.gallery-prev',root).onclick=()=>{setPause(true);change(-1,true)};
 toggle.onclick=()=>setPause(!paused);
 track.addEventListener('pointerdown',()=>setPause(true),{passive:true});
 track.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))setPause(true)},{passive:true});
 track.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setPause(true);change(e.key==='ArrowRight'?1:-1,true)}
 });
 track.addEventListener('focusin',()=>setPause(true));
 track.addEventListener('scroll',update,{passive:true});
 root.addEventListener('mouseenter',()=>{hovered=true;schedule()});
 root.addEventListener('mouseleave',()=>{hovered=false;schedule()});
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(items=>{visible=items.some(item=>item.isIntersecting);schedule()},{threshold:.15});
  observer.observe(root);
 }else visible=true;
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',()=>setPause(reduced.matches));
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',update,{passive:true});
 setPause(paused);update();
}
