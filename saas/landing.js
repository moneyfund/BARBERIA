import {PLANS,pic} from './model.js';
import {esc,icon,logo,link,usd,assetPhoto} from './ui.js';

const sample='/shop?preview=1';
const features=[
 ['calendar','Agenda','Controla horarios y reservas por profesional.'],
 ['inbox','Reservas','Recibe y confirma las solicitudes en un lugar.'],
 ['users','Clientes','Consulta historial, visitas y contacto.'],
 ['razor','Servicios','Edita precios, imágenes y duración.'],
 ['bars','Ingresos','Revisa los servicios completados.'],
 ['globe','Web propia','Publica tu catálogo y enlace de reservas.']
];
export function renderLanding(mode){
 const demo=mode!=='live';
 document.title='FERRO OS — Software para barberías';
 return `<div class="landing refined-landing">
 <header class="landing-nav"><div class="container nav-inner">${logo()}<nav aria-label="Navegación principal"><a href="#producto">Producto</a><a href="#funciones">Funciones</a><a href="#planes">Precios</a></nav><div class="nav-cta"><a href="/dashboard" class="login-link">Ingresar</a>${link(demo?'Explorar':'Empezar','/dashboard','primary')}</div><button class="mobile-menu" data-mobile-menu aria-label="Abrir menú" aria-expanded="false">${icon('menu',22)}</button></div></header>
 <main>
 <section class="film" aria-label="FERRO OS">
  <div class="film-layer" aria-hidden="true">
   <img class="editorial-image current" src="/assets/pexels-1836983.jpg" alt="" fetchpriority="high">
   <img src="/assets/pexels-5853394.jpg" alt="" fetchpriority="low">
   <img src="/assets/pexels-34865582.jpg" alt="" fetchpriority="low">
  </div>
  <div class="container film-layout">
   <div class="film-copy">
    <div class="overline">Software para barberías</div>
    <h1>Tu barbería,<br><em>en orden.</em></h1>
    <p>Reservas, clientes y equipo.<br>Todo bajo el mismo techo.</p>
    <div class="film-links">${link(demo?'Probar plataforma':'Empezar gratis','/dashboard','primary big','forward')}${link('Ver una barbería',sample,'outline big')}</div>
    <small>14 días de prueba <i></i> Sin tarjeta</small>
   </div>
   <div class="film-foot">
    <a href="#producto">${icon('descend',18)} <span>Descubrir</span></a>
    <div class="film-picker" role="group" aria-label="Explorar funciones">
     <div class="film-status" aria-live="polite" aria-atomic="true">
      ${[['calendar','Agenda','Confirma cada cita'],['razor','Servicios','Define precios y duración'],['globe','Tu web','Comparte tu catálogo']].map(([i,n,t],j)=>'<div '+(j?'hidden':'')+'><span>'+icon(i,23)+'</span><div><small>0'+(j+1)+' / 03 &nbsp; · &nbsp; '+n+'</small><strong>'+t+'</strong></div></div>').join('')}
     </div>
     <button data-shot="-1" aria-label="Función anterior">${icon('chevron')}</button>
     <button data-shot="1" aria-label="Función siguiente">${icon('chevron')}</button>
    </div>
   </div>
  </div>
 </section>
 <section id="producto" class="container section editorial-product"><div class="section-intro"><div><h2>Del enlace <em>al sillón.</em></h2></div><p>El cliente reserva en tu web. Tú gestionas cada cita desde FERRO.</p></div><div class="editorial-product-grid"><article class="product-photo-card"><img src="${assetPhoto(pic(34865582,1200))}" alt="Interior de una barbería" loading="lazy" referrerpolicy="no-referrer"><div><h3>Tu web.</h3><p>Un catálogo que puedes compartir con tus clientes.</p>${link('Ver ejemplo',sample,'light-btn')}</div></article><article class="product-ops-card"><div><h3>Tu panel.</h3><p>Confirma citas y organiza el trabajo de tu equipo.</p></div><div class="ops-preview">${[['calendar','Hoy','3 citas'],['inbox','Por confirmar','1 solicitud'],['razor','Servicios','6 publicados']].map(([i,t,v])=>'<div><span>'+icon(i,21)+'</span><strong>'+t+'</strong><small>'+v+'</small></div>').join('')}</div>${link('Abrir el panel','/dashboard','dark-btn')}</article></div></section>
 <section id="funciones" class="container section editorial-features"><div class="section-intro"><h2>El día a día <em>del estudio.</em></h2></div><div class="editorial-feature-grid">${features.map(([i,t,d])=>'<article><span>'+icon(i,24)+'</span><div><h3>'+t+'</h3><p>'+d+'</p></div></article>').join('')}</div></section>
 <section id="planes" class="pricing-section refined-pricing"><div class="container section"><div class="section-intro"><h2>Elige <em>tu plan.</em></h2><p>14 días de prueba. Precios mensuales en USD.</p></div><div class="pricing-grid">${Object.entries(PLANS).map(([k,p])=>'<article class="price-card '+(k==='professional'?'recommended':'')+'"><h3>'+p.name+'</h3><div class="price">'+usd(p.price)+'<small>/ mes</small></div><ul>'+p.features.map(f=>'<li>'+icon('check',17)+esc(f)+'</li>').join('')+'</ul>'+link('Elegir '+p.name,'/dashboard?plan='+k,k==='professional'?'primary':'outline','arrow')+'</article>').join('')}</div><p class="pricing-note">Activación manual · Sin cobros automáticos.</p></div></section>
 <section class="container bottom-cta"><h2>Abre las puertas<br><em>de tu barbería.</em></h2>${link('Crear mi barbería','/dashboard','primary big')}</section>
 </main><footer class="landing-footer"><div class="container">${logo()}<a href="/dashboard">Ingresar</a><a href="/control">Administración</a><a href="https://xarcontech.com" target="_blank" rel="noopener">Desarrollado por XARCON TECH ↗</a></div></footer></div>`;
}
