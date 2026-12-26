import {PLANS,pic} from './model.js';
import {esc,icon,logo,link,img,usd,assetPhoto} from './ui.js';

const sample='/shop?preview=1';
const sampleRows=[['09:00','Corte clásico','Confirmada'],['10:30','Corte + barba','Pendiente'],['12:00','Degradado','Confirmada']];
const features=[
 ['calendar','Agenda','Controla horarios y reservas por profesional.'],
 ['inbox','Reservas','Recibe y confirma las solicitudes en un lugar.'],
 ['users','Clientes','Consulta historial, visitas y contacto.'],
 ['cut','Servicios','Edita precios, imágenes y duración.'],
 ['bars','Ingresos','Revisa los servicios completados.'],
 ['globe','Web propia','Publica tu catálogo y enlace de reservas.']
];
export function renderLanding(mode){
 const demo=mode!=='live';
 document.title='FERRO OS — Software para barberías';
 return `<div class="landing refined-landing">
 <header class="landing-nav"><div class="container nav-inner">${logo()}<nav aria-label="Navegación principal"><a href="#producto">Producto</a><a href="#funciones">Funciones</a><a href="#planes">Precios</a></nav><div class="nav-cta"><a href="/dashboard" class="login-link">Ingresar</a>${link(demo?'Explorar':'Empezar','/dashboard','primary')}</div><button class="mobile-menu" data-mobile-menu aria-label="Abrir menú" aria-expanded="false">${icon('menu',22)}</button></div></header>
 <main>
 <section class="editorial-hero container">
  <div class="editorial-copy"><div class="editorial-label"><span></span> Software para barberías</div><h1>Tu barbería,<br>en <em>orden.</em></h1><p>Agenda, clientes, equipo y una web propia. Todo en un solo lugar.</p><div class="editorial-actions">${link(demo?'Probar plataforma':'Empezar gratis','/dashboard','primary big')}${link('Ver una barbería',sample,'outline big','arrow')}</div><small class="trial-note">${icon('check',16)} 14 días de prueba · Sin tarjeta</small></div>
  <div class="editorial-visual"><img class="editorial-image" src="${assetPhoto(pic(7518746,1500))}" alt="Barbero concentrado en su trabajo" fetchpriority="high" referrerpolicy="no-referrer"><div class="editorial-shade"></div><div class="agenda-preview"><div class="ap-head"><span class="ap-logo">F.</span><div><small>FERRO OS</small><strong>Agenda de hoy</strong></div><span class="ap-date">${icon('calendar',18)}</span></div><div class="ap-summary"><span>Próximas citas</span><strong>3</strong></div><div class="ap-list">${sampleRows.map(([h,n,state])=>'<div><time>'+h+'</time><div><strong>'+n+'</strong><small>'+state+'</small></div><i class="'+(state==='Pendiente'?'pending':'')+'"></i></div>').join('')}</div><div class="ap-footer"><span>Vista ilustrativa</span><span>${icon('calendar',15)} Agenda</span></div></div></div>
 </section>
 <section class="editorial-proof container" aria-label="Beneficios">${[['calendar','Reservas online'],['globe','Tu propia web'],['users','Equipo y clientes'],['shield','Datos privados']].map(([i,t])=>'<div>'+icon(i,23)+'<span>'+t+'</span></div>').join('')}</section>
 <section id="producto" class="container section editorial-product"><div class="section-intro"><div><h2>Una mejor experiencia.<br>Para todos.</h2></div><p>El cliente reserva en tu web. Tú gestionas cada cita desde FERRO.</p></div><div class="editorial-product-grid"><article class="product-photo-card"><img src="${assetPhoto(pic(34865582,1200))}" alt="Interior de una barbería" loading="lazy" referrerpolicy="no-referrer"><div><h3>Tu marca, online.</h3><p>Un catálogo que puedes compartir con tus clientes.</p>${link('Ver ejemplo',sample,'light-btn')}</div></article><article class="product-ops-card"><div><h3>Tu agenda, al día.</h3><p>Confirma citas y organiza el trabajo de tu equipo.</p></div><div class="ops-preview">${[['calendar','Hoy','3 citas'],['inbox','Por confirmar','1 solicitud'],['cut','Servicios','6 publicados']].map(([i,t,v])=>'<div><span>'+icon(i,21)+'</span><strong>'+t+'</strong><small>'+v+'</small>'+icon('chevron',15)+'</div>').join('')}</div>${link('Abrir el panel','/dashboard','dark-btn')}</article></div></section>
 <section id="funciones" class="container section editorial-features"><div class="section-intro"><h2>Lo esencial,<br>bien resuelto.</h2></div><div class="editorial-feature-grid">${features.map(([i,t,d])=>'<article><span>'+icon(i,24)+'</span><div><h3>'+t+'</h3><p>'+d+'</p></div></article>').join('')}</div></section>
 <section id="planes" class="pricing-section refined-pricing"><div class="container section"><div class="section-intro"><h2>Elige tu plan.</h2><p>14 días de prueba. Precios mensuales en USD.</p></div><div class="pricing-grid">${Object.entries(PLANS).map(([k,p])=>'<article class="price-card '+(k==='professional'?'recommended':'')+'"><h3>'+p.name+'</h3><div class="price">'+usd(p.price)+'<small>/ mes</small></div><ul>'+p.features.map(f=>'<li>'+icon('check',17)+esc(f)+'</li>').join('')+'</ul>'+link('Elegir '+p.name,'/dashboard?plan='+k,k==='professional'?'primary':'outline','arrow')+'</article>').join('')}</div><p class="pricing-note">Activación manual de membresías. Todavía no se realizan cargos automáticos.</p></div></section>
 <section class="container bottom-cta"><h2>Tu próximo corte.<br>Tu próxima cita.</h2>${link('Crear mi barbería','/dashboard','primary big')}</section>
 </main><footer class="landing-footer"><div class="container">${logo()}<a href="/dashboard">Ingresar</a><a href="/control">Administración</a><a href="https://xarcontech.com" target="_blank" rel="noopener">Desarrollado por XARCON TECH ↗</a></div></footer></div>`;
}
