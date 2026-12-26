import {reveal} from './motion.js';
import {init,getMode} from './client.js';
import {renderLanding} from './landing.js';
import {renderDashboard,dashboardClick} from './dashboard.js';
import {renderControl,controlClick} from './control.js';
import {renderShop,shopClick} from './shop.js';
import {$,esc,icon,logo,btn,link,toast} from './ui.js';
const path=location.pathname.replace(/\.html$/,'').replace(/\/$/,'');
const page=path==='/dashboard'||path==='/admin'?'dashboard':path==='/control'?'control':path==='/shop'?'shop':'landing';
let initialized=false;
async function start(){
 try{const state=await init({marketing:page==='landing'});initialized=true;if(page==='dashboard')await renderDashboard();else if(page==='control')await renderControl();else if(page==='shop')await renderShop();else {document.body.className='landing-body';$('#app').innerHTML=renderLanding(state.mode);}}
 catch(e){document.body.className='workspace-body';$('#app').innerHTML='<div class="picker-page"><header>'+logo('/')+'</header><main class="picker-main"><h1>No pudimos abrir esta página.</h1><p class="muted">'+esc(e.message)+'</p>'+btn('Reintentar','data-retry','primary','arrow')+' '+link('Volver al inicio','/','outline')+'</main></div>'}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-retry]')){location.reload();return}if(!initialized)return;if(e.target.closest('[data-mobile-menu]')){const nav=$('.landing-nav'),open=nav?.classList.toggle('menu-open');e.target.closest('[data-mobile-menu]').setAttribute('aria-expanded',String(!!open));return}if(e.target.closest('.landing-nav nav a')){$('.landing-nav')?.classList.remove('menu-open');$('[data-mobile-menu]')?.setAttribute('aria-expanded','false')}if(page==='dashboard')dashboardClick(e);else if(page==='control')controlClick(e);else if(page==='shop')shopClick(e)});
start().finally(reveal);
