import {styleGallery} from './gallery.js';
import {today,shiftDate,dateText,safeImage,pic,makeTenant,publicTenant} from './model.js';
import {api,getMode} from './client.js';
import {$,$$,esc,icon,btn,link,img,fmt,field,select,textArea,openModal,closeModal,toast,bindModal,empty,formData,assetPhoto,servicePhoto} from './ui.js';
let shop,available,booking={},slotSeq=0,category='Todos',step=1,preview=false;
const slug=()=>new URLSearchParams(location.search).get('slug')||'ferro';
const sample=()=>{const t=makeTenant({slug:'ferro-demo',name:'FERRO Barber Studio',plan:'professional'});t.status='active';t.branding={...t.branding,hero:'/assets/pexels-5853394.jpg',headline:'El arte de un buen corte.',description:'Cortes de precisión, barba y cuidado personal.',location:'Matagalpa · Nicaragua'};t.barbers=[{id:'barber-1',name:'Mateo',specialty:'Corte y degradados',branchId:'main',active:true},{id:'barber-2',name:'Adrián',specialty:'Barba y styling',branchId:'main',active:true}];return publicTenant(t)};
const bookAttrs=()=>!available?'disabled':'';
function headline(text){
 const words=text.trim().split(/\s+/), accent=words.splice(words.length>4?-2:-1);
 return '<h1 class="'+(text.length>38?'long-title':'')+'">'+esc(words.join(' '))+' <em>'+esc(accent.join(' '))+'</em></h1>';
}
export async function renderShop(){
 preview=new URLSearchParams(location.search).get('preview')==='1';
 if(preview){shop=sample();available=true}else{const r=await api('shop',{slug:slug()});shop=r.shop;available=r.available}
 category='Todos';document.title=shop.name+' — Reservas online';document.body.className='shop-body';
 const b=shop.branding,accent=/^#[a-f0-9]{6}$/i.test(b.accent)?b.accent:'#c8a86b';
 document.documentElement.style.setProperty('--shop-accent',accent);const rgb=accent.slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);document.documentElement.style.setProperty('--shop-on-accent',(rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722)>.179?'#142018':'#fff');
 const wa=b.whatsapp?'https://wa.me/'+esc(b.whatsapp)+'?text='+encodeURIComponent('Hola, quisiera consultar por una cita en '+shop.name):'';
 $('#app').innerHTML=`<div class="shop-page refined-shop ${b.theme==='light'?'shop-light':''}" id="shop-top"><header class="shop-nav"><div class="container"><a class="shop-brand" href="${preview?'/shop?preview=1':'/shop?slug='+esc(shop.slug)}">${b.logo?img(safeImage(b.logo),shop.name,'shop-logo-img'):'<span class="shop-letter">'+esc(shop.name[0])+'</span>'}<strong>${esc(shop.name)}</strong></a><nav aria-label="Navegación de barbería"><a href="#services">Servicios</a><a href="#team">Equipo</a><a href="#visit">Ubicación</a></nav>${btn('Reservar','data-book="" '+bookAttrs(),'shop-btn','calendar')}</div></header>
 <main><section class="shop-hero"><div class="shop-hero-img"><img src="${esc(preview?b.hero:assetPhoto(safeImage(b.hero)||pic(7518746,1600)))}" alt="Portada de ${esc(shop.name)}" fetchpriority="high" referrerpolicy="no-referrer"></div><div class="shop-hero-overlay"></div><div class="container shop-hero-content"><div class="shop-location">${icon('pin',15)} ${esc(b.location||'Barbería')}</div>${headline(b.headline||'El estilo es actitud.')}<p>${esc(b.description)}</p><div class="shop-actions">${btn('Reservar cita','data-book="" '+bookAttrs(),'shop-btn big','calendar')}<a class="shop-secondary" href="#services">Ver servicios ${icon('down',16)}</a></div>${!available?'<div class="shop-warning">Reservas en línea no disponibles.</div>':''}${preview||getMode()==='demo'?'<div class="shop-warning">'+(preview?'Catálogo de ejemplo · No acepta citas reales.':'Demostración local · Usa datos ficticios.')+'</div>':''}</div></section>
 ${styleGallery(shop.services,available)}
 <section class="container shop-services" id="services"><div class="shop-section-head"><h2>Servicios</h2><span class="shop-count">${shop.services.length} disponibles</span></div><div class="shop-filters" id="shop-filters" aria-label="Filtrar servicios">${['Todos',...new Set(shop.services.map(s=>s.category))].map(c=>'<button data-category="'+esc(c)+'" aria-pressed="'+String(category===c)+'" class="'+(category===c?'active':'')+'">'+esc(c)+'</button>').join('')}</div><div class="shop-grid" id="shop-grid" aria-live="polite"></div></section>
 <section id="team" class="shop-team"><div class="container"><div class="shop-section-head"><h2>Equipo</h2></div><div class="barber-grid">${shop.barbers.map(b=>'<article><div class="barber-avatar">'+esc(b.name.slice(0,2).toUpperCase())+'</div><div><h3>'+esc(b.name)+'</h3><p>'+esc(b.specialty)+'</p><small>'+esc(shop.branches.find(x=>x.id===b.branchId)?.name||'')+'</small></div>'+btn('Elegir','data-book="" data-barber="'+esc(b.id)+'" '+bookAttrs(),'shop-outline','chevron')+'</article>').join('')||empty('Equipo por definir','Contacta al negocio para más información.')}</div></div></section>
 <section id="visit" class="container shop-visit"><div><h2>Visítanos</h2><div class="visit-details"><p>${icon('pin',20)} <span>${esc(b.location)}</span></p><p>${icon('clock',20)} <span>${esc(shop.schedule.open)} – ${esc(shop.schedule.close)}<small>${shop.schedule.days.map(d=>['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][d]).join(' · ')}</small></span></p></div><div class="shop-branches">${shop.branches.map(x=>'<p><strong>'+esc(x.name)+'</strong><span>'+esc(x.address)+'</span></p>').join('')}</div>${wa?'<a class="btn shop-btn" href="'+wa+'" target="_blank" rel="noopener">'+icon('whatsapp',20)+' WhatsApp</a>':btn('Reservar cita','data-book="" '+bookAttrs(),'shop-btn','calendar')}</div><div class="visit-photo">${img(pic(34865582,1200),'Interior de barbería de referencia')}</div></section>
 </main><footer class="shop-footer"><div class="container"><strong>${esc(shop.name)}</strong><a href="/">Powered by FERRO OS</a><a href="https://xarcontech.com" target="_blank" rel="noopener">XARCON TECH ↗</a></div></footer>
 <nav class="shop-bottom" aria-label="Navegación móvil"><a href="#shop-top">${icon('home',22)}<span>Inicio</span></a><a href="#services">${icon('cut',22)}<span>Servicios</span></a><a href="#team">${icon('users',22)}<span>Equipo</span></a>${wa?'<a href="'+wa+'" target="_blank" rel="noopener">'+icon('whatsapp',22)+'<span>Contacto</span></a>':'<a href="#visit">'+icon('pin',22)+'<span>Visítanos</span></a>'}<button class="shop-bottom-book" data-book="" ${bookAttrs()}>${icon('calendar',22)}<span>Reservar</span></button></nav></div>`;
 $('.refined-shop').style.setProperty('--shop-on-accent',document.documentElement.style.getPropertyValue('--shop-on-accent'));
 renderServices();
}
function renderServices(){const list=shop.services.filter(s=>category==='Todos'||s.category===category);$('.shop-count').textContent=list.length+(list.length===1?' disponible':' disponibles');$('#shop-grid').innerHTML=list.map(s=>`<article class="shop-card"><div class="shop-card-img">${img(safeImage(servicePhoto(s))||pic(7518746,900),s.name)}</div><div class="shop-card-info"><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p><div class="service-meta"><span>${icon('clock',15)} ${s.duration} min</span><strong>${fmt(s.price)}</strong></div>${btn('Reservar','data-book="'+esc(s.id)+'" '+bookAttrs(),'shop-outline','chevron')}</div></article>`).join('')||empty('No hay servicios publicados','Pronto actualizaremos el catálogo.')}

export function shopClick(e){
 const c=e.target.closest('[data-category]');if(c){category=c.dataset.category;$$('[data-category]').forEach(b=>{b.classList.toggle('active',b===c);b.setAttribute('aria-pressed',String(b===c))});renderServices();return}
 const b=e.target.closest('[data-book]');if(!b||!available)return;
 if(preview){openModal('Conoce FERRO OS','<p class="muted">Este es un catálogo de ejemplo. Las reservas reales se habilitan en la web de cada barbería.</p>'+link('Crear mi barbería','/dashboard','primary big','arrow'));return}
 if(!shop.services.length||!shop.barbers.length){toast('No hay profesionales o servicios disponibles.',true);return}
 booking={slug:shop.slug,serviceId:b.dataset.book||shop.services[0].id,barberId:b.dataset.barber||shop.barbers[0].id,date:today(),time:'',name:'',phone:'',notes:''};
 if(!shop.schedule.days.length){toast('No hay días de atención disponibles.',true);return}
 while(!shop.schedule.days.includes(new Date(booking.date+'T12:00:00Z').getUTCDay()))booking.date=shiftDate(booking.date,1);
 step=1;renderBooking();
}
function summary(){const s=shop.services.find(x=>x.id===booking.serviceId),b=shop.barbers.find(x=>x.id===booking.barberId);return '<div class="booking-summary-icon">'+icon('calendar',24)+'</div><div><strong>'+esc(s.name)+'</strong><small>'+esc(b.name)+' · '+esc(dateText(booking.date))+' · '+esc(booking.time)+'</small></div><strong>'+fmt(s.price)+'</strong>'}
function showStep(n){step=n;const f=$('#book-form');if(!f)return;$('#booking-step-one').hidden=n!==1;$('#booking-step-two').hidden=n!==2;$('#booking-step-label').textContent=n===1?'1 de 2 · Servicio y horario':'2 de 2 · Tus datos';$('#booking-progress').style.width=n===1?'50%':'100%';$('#booking-summary').innerHTML=summary();f.querySelector('[type=submit]').disabled=n!==2||!booking.time;$('#booking-next').disabled=!booking.time;$('#booking-next').hidden=n!==1;$('#booking-submit').hidden=n!==2;$('#booking-back').hidden=n!==2;$('.dialog').scrollTop=0;$('#booking-step-label').focus({preventScroll:true})}
function renderBooking(){
 const demo=getMode()==='demo',s=shop.services.find(x=>x.id===booking.serviceId);
 openModal('Reserva tu cita',`<div class="booking-steps"><span id="booking-step-label" tabindex="-1">1 de 2 · Servicio y horario</span><div><i id="booking-progress"></i></div></div><form id="book-form" class="booking-form"><div id="booking-step-one"><div class="form-grid">${select('Servicio','serviceId',shop.services.map(x=>[x.id,x.name+' · '+fmt(x.price)]),booking.serviceId)}${select('Profesional','barberId',shop.barbers.map(x=>[x.id,x.name]),booking.barberId)}${field('Fecha','date',booking.date,'date','required min="'+today()+'" max="'+shiftDate(today(),60)+'"')}<div class="field"><span>Duración</span><div class="field-static" id="duration">${s.duration} minutos</div></div></div><div class="time-label"><strong>Elige una hora</strong><span id="slot-date">${dateText(booking.date)}</span></div><div class="slots" id="slots" aria-live="polite">Comprobando disponibilidad…</div></div><div id="booking-step-two" hidden><div id="booking-summary" class="booking-summary"></div><div class="form-grid">${field('Nombre','name',booking.name,'text','required maxlength="80" autocomplete="name"')}${field('WhatsApp / teléfono','phone',booking.phone,'tel','required maxlength="20" autocomplete="tel"')}</div>${textArea('Comentarios (opcional)','notes',booking.notes,'maxlength="250"')}<p class="booking-disclaimer">${demo?'Demostración: usa solo datos ficticios.':'La barbería te contactará para confirmar tu cita.'}</p></div><div class="booking-end"><div><small>Total</small><strong id="booking-total">${fmt(s.price)}</strong></div><div class="booking-actions"><button class="btn ghost" type="button" id="booking-back" hidden>${icon('back',18)} Atrás</button><button class="btn primary" type="button" id="booking-next" disabled>Continuar ${icon('chevron',18)}</button><button class="btn primary" type="submit" id="booking-submit" hidden disabled>Solicitar cita ${icon('check',18)}</button></div></div></form>`,true);
 const f=$('#book-form');$('.dialog').classList.add('booking-dialog');
 f.addEventListener('input',e=>{if(['name','phone','notes'].includes(e.target.name))booking[e.target.name]=e.target.value});
 f.addEventListener('change',e=>{if(!['serviceId','barberId','date'].includes(e.target.name)||!e.target.value)return;booking[e.target.name]=e.target.value;booking.time='';const s=shop.services.find(x=>x.id===booking.serviceId);$('#duration').textContent=s.duration+' minutos';$('#booking-total').textContent=fmt(s.price);$('#slot-date').textContent=dateText(booking.date);loadSlots()});
 $('#slots').addEventListener('click',e=>{
  const next=e.target.closest('[data-next-day]');
  if(next){f.elements.date.value=next.dataset.nextDay;f.elements.date.dispatchEvent(new Event('change',{bubbles:true}));return}
  const x=e.target.closest('[data-time]');if(!x)return;booking.time=x.dataset.time;$$('[data-time]',$('#slots')).forEach(b=>{b.classList.toggle('selected',b===x);b.setAttribute('aria-pressed',String(b===x))});$('#booking-next').disabled=false});
 $('#booking-next').onclick=()=>{if(booking.time)showStep(2)};$('#booking-back').onclick=()=>showStep(1);
 bindModal(async()=>{if(step!==2||!booking.time)throw Error('Elige un horario.');const r=await api('book',booking);openModal('Solicitud recibida',`<div class="reservation-success">${icon('check',40)}<h3>¡Todo listo!</h3><p>${esc(r.booking.serviceName)} · ${dateText(r.booking.date)} · ${esc(r.booking.time)}</p><p>Tu solicitud está pendiente de aprobación. ${demo?'Este registro es una demostración local.':'La barbería te contactará para confirmarla.'}</p>${btn('Volver al sitio','data-dismiss','primary')}</div>`);});
 loadSlots();
}
function nextWorkingDay(){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(booking.date)||booking.date<today())return '';
 for(let offset=1;offset<=7;offset++){
  const day=shiftDate(booking.date,offset);
  if(day>shiftDate(today(),60))break;
  if(shop.schedule.days.includes(new Date(day+'T12:00:00Z').getUTCDay()))return btn('Ver '+dateText(day),'type="button" data-next-day="'+day+'"','outline','forward');
 }
 return '';
}
async function loadSlots(){
 const seq=++slotSeq,f=$('#book-form');if(!f)return;$('#booking-next').disabled=true;f.querySelector('[type=submit]').disabled=true;$('#slots').scrollTop=0;
 $('#slots').innerHTML='<div class="slot-message">Comprobando disponibilidad…</div>';
 try{const {slots}=await api('slots',{slug:booking.slug,barberId:booking.barberId,serviceId:booking.serviceId,date:booking.date});if(seq!==slotSeq||!$('#slots'))return;$('#slots').innerHTML=slots.length?slots.map(t=>'<button type="button" data-time="'+esc(t)+'" aria-pressed="false">'+esc(t)+'</button>').join(''):'<div class="slot-message">No hay horas disponibles.'+nextWorkingDay()+'</div>'}catch(e){if(seq===slotSeq&&$('#slots'))$('#slots').textContent=e.message}
}
