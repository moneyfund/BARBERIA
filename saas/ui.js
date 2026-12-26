import {STATUS,pic,dateText} from './model.js';
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 forward:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 descend:'<path d="M12 3v18m-7-7 7 7 7-7"/>',
 razor:'<path d="m4 16 13-13 4 4L9 19l-5 1zM5 16l3 3M7 17l13 1M13 9l2 2"/>',
 google:'<g stroke="none"><path fill="#4285F4" d="M22 12.23c0-.75-.07-1.47-.19-2.14H12v4.05h5.6a4.8 4.8 0 0 1-2.08 3.12v2.63h3.38C20.87 18.07 22 15.4 22 12.23Z"/><path fill="#34A853" d="M12 22.4c2.81 0 5.17-.93 6.9-2.51l-3.38-2.63A6.26 6.26 0 0 1 6.1 14H2.6v2.7a10.44 10.44 0 0 0 9.4 5.7Z"/><path fill="#fbbc04" d="M6.1 14a6.4 6.4 0 0 1 0-4L2.6 7.3a10.4 10.4 0 0 0 0 9.4Z"/><path fill="#ea4335" d="M12 5.8a5.7 5.7 0 0 1 4 1.54l3.02-3A10.47 10.47 0 0 0 2.6 7.3L6.1 10A6.3 6.3 0 0 1 12 5.8Z"/></g>',
 dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2M14 14h2M8 18h2"/>',
 inbox:'<path d="M4 5h16l2 11v4H2v-4L4 5Z"/><path d="M2 16h6l2 3h4l2-3h6"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 users:'<path d="M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2M21 21v-2a5 5 0 0 0-4-4.9"/><circle cx="10" cy="7" r="4"/><path d="M17 3a4 4 0 0 1 0 8"/>',
 cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.3 8 12.2 12.2M8.3 16l12.2-12.2M12 12h.1"/>',
 money:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.1M18 12h.1"/>',
 store:'<path d="m3 3-1 6a4 4 0 0 0 7 3 4 4 0 0 0 6 0 4 4 0 0 0 7-3l-1-6H3Z"/><path d="M4 13v8h16v-8M10 21v-5h4v5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3 4 0 1 3 3 .5 2.5 3-1.8 2.5 1.8 2.5-2.5 3-3 .5-1 3h-4l-1-3-3-.5-2.5-3L5.3 12 3.5 9.5 6 6.5 9 6Z"/>',
 card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
 logout:'<path d="M10 17l5-5-5-5M15 12H3M13 3h7v18h-7"/>',
 arrow:'<path d="M5 19 19 5M7 5h12v12"/>', chevron:'<path d="m9 18 6-6-6-6"/>', down:'<path d="m6 9 6 6 6-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', check:'<path d="m5 12 4 4L19 6"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="m16 16 5 5"/>', link:'<path d="m10 13 4-4M7 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M17 8l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0) scale(.9)"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', shield:'<path d="M12 3 3 7v5c0 5 4 8 9 10 5-2 9-5 9-10V7l-9-4Z"/><path d="m8 12 3 3 5-6"/>',
 bars:'<path d="M3 3v18h18M7 16v-4M12 16V7M17 16v-7"/>', mobile:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 19h4"/>',
 home:'<path d="m3 10 9-7 9 7v10H3Z M9 20v-7h6v7"/>',
 pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 whatsapp:'<path d="M5 19 3 21l1-5a9 9 0 1 1 4 4Z"/><path d="M8 8c0 4 4 8 8 8l1-3-3-1-1 1-2-2 1-1-1-3Z"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 back:'<path d="m14 6-6 6 6 6M8 12h13"/>',
 menu:'<path d="M3 8h18M8 16h13"/>'
};
export const icon=(n,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[n]||icons.dashboard)+'</svg>';
export const logo=(href='/',small=false)=>'<a class="ferro-logo" href="'+esc(href)+'"><span class="mark"><img src="/favicon.svg" alt="" width="40" height="40"></span><div><strong>FERRO<span> OS</span></strong>'+(!small?'<small>BY XARCON TECH</small>':'')+'</div></a>';
export const btn=(label,attrs='',cls='primary',ic='')=>'<button class="btn '+cls+'" '+attrs+'>'+esc(label)+(ic?icon(ic,17):'')+'</button>';
export const link=(label,href,cls='primary',ic='arrow')=>'<a class="btn '+cls+'" href="'+esc(href)+'">'+esc(label)+(ic?icon(ic,17):'')+'</a>';
export const fmt=n=>'C$ '+Number(n||0).toLocaleString('es-NI',{maximumFractionDigits:2});
export const usd=n=>'$'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:0});
export function labelTables(root=document){for(const table of $$('table',root)){const headers=$$('thead th',table).map(h=>h.textContent.trim());for(const row of $$('tbody tr',table))$$('td',row).forEach((cell,i)=>cell.dataset.label=headers[i]||'')}}
export const status=s=>'<span class="chip '+esc(s)+'"><i></i>'+esc(STATUS[s]||({active:'Activa',trial:'Prueba',suspended:'Suspendida',past_due:'Vencida'}[s])||s)+'</span>';
export const empty=(title='No hay registros',desc='Los datos aparecerán aquí cuando empieces a operar.')=>'<div class="empty-state">'+icon('inbox',35)+'<strong>'+esc(title)+'</strong><p>'+esc(desc)+'</p></div>';
const stockIDs=new Set(['7518746','34865582','7447132','19287848','5568407','4625641','7697364','7447152']);
export function assetPhoto(src){
 try{const u=new URL(src);const match=u.pathname.match(/^\/photos\/(\d+)\/pexels-photo-\1\.jpeg$/);if(u.hostname==='images.pexels.com'&&match&&stockIDs.has(match[1]))return '/assets/pexels-'+match[1]+'.jpg'}catch{}
 return src||'/assets/pexels-7518746.jpg'
}
export const servicePhoto=s=>s.id==='kids'&&!s.image?pic(7697364):s.id==='signature'&&s.image?.includes('pexels-photo-7518746.jpeg')?pic(7447152):s.image;
export const img=(src,alt='',className='')=>'<img class="'+esc(className)+'" src="'+esc(assetPhoto(src))+'" alt="'+esc(alt)+'" loading="lazy" referrerpolicy="no-referrer">';
export function toast(msg,error=false){const x=$('#toast');x.textContent=msg;x.className='visible'+(error?' error':'');clearTimeout(toast.t);toast.t=setTimeout(()=>x.className='',3700)}
let before;
export function openModal(title,body,wide=false){before=document.activeElement;$('#modal').innerHTML='<div class="overlay" data-dismiss><section role="dialog" aria-modal="true" aria-label="'+esc(title)+'" class="dialog '+(wide?'wide':'')+'"><button class="x" data-dismiss aria-label="Cerrar">'+icon('close')+'</button><h2>'+esc(title)+'</h2>'+body+'</section></div>';document.body.classList.add('modal-on');setTimeout(()=>{const target=matchMedia('(max-width: 800px)').matches?$('#modal .x'):$('#modal input:not([type=hidden]),#modal select,#modal .x');target?.focus({preventScroll:true})},0)}
export function closeModal(){$('#modal').innerHTML='';document.body.classList.remove('modal-on');before?.focus?.()}
export function formData(form){return Object.fromEntries(new FormData(form))}
export const field=(label,name,value='',type='text',extra='')=>'<label class="field"><span>'+esc(label)+'</span><input name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
export const select=(label,name,opts,value)=>'<label class="field"><span>'+esc(label)+'</span><select name="'+esc(name)+'">'+opts.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
export const textArea=(label,name,value='',extra='')=>'<label class="field"><span>'+esc(label)+'</span><textarea name="'+esc(name)+'" rows="3" '+extra+'>'+esc(value)+'</textarea></label>';
export const checkbox=(label,name,checked=true)=>'<label class="check"><input type="checkbox" name="'+esc(name)+'" '+(checked?'checked':'')+'> '+esc(label)+'</label>';
export const modalActions=(label='Guardar')=>'<div class="dialog-actions">'+btn('Cancelar','type="button" data-dismiss','ghost')+btn(label,'type="submit"','primary','check')+'</div>';
export function bindModal(fn){const f=$('#modal form');if(!f)return;f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('[type=submit]');b.disabled=true;try{await fn(formData(f),f)}catch(err){toast(err.message,true)}finally{if(b.isConnected)b.disabled=false}}}
document.addEventListener('click',e=>{if(e.target.hasAttribute('data-dismiss')||e.target.closest('button[data-dismiss]'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal').childElementCount)closeModal();if(e.key==='Tab'&&$('#modal').childElementCount){const a=$$('#modal button:not(:disabled),#modal input:not([type=hidden]),#modal select,#modal textarea,#modal a[href]');if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0]?.focus()}}});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){if(!e.target.dataset.fallback){e.target.dataset.fallback='1';e.target.src='/assets/pexels-7518746.jpg'}else{e.target.classList.add('image-unavailable')}}},true);
