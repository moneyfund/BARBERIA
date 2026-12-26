import {brandDesign,departmentOf,DEPARTMENTS,FONT_STYLES,HERO_STYLES,placeLabel,locationDetail,safeImage,pic} from './model.js';
import {$,$$,esc,icon,btn,field,select,textArea,checkbox,formData,assetPhoto,toast} from './ui.js';
import {mediaField,bindMedia,saveMedia} from './media.js';

export const departmentField=(value='',label='Departamento / región')=>'<label class="field"><span>'+esc(label)+'</span><select name="department" required><option value="" disabled '+(!DEPARTMENTS.includes(value)?'selected':'')+'>Selecciona una ubicación</option>'+DEPARTMENTS.map(d=>'<option '+(d===value?'selected':'')+' value="'+esc(d)+'">'+esc(d)+'</option>').join('')+'</select></label>';
export function publicHeadline(text='El estilo es actitud.'){
 const words=String(text||'El estilo es actitud.').trim().split(/\s+/),accent=words.splice(words.length>4?-2:-1);
 return esc(words.join(' '))+' <em>'+esc(accent.join(' '))+'</em>';
}
const validAccent=v=>/^#[a-f0-9]{6}$/i.test(v||'')?v:'#c8a86b';
export function contrast(accent){const rgb=validAccent(accent).slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.179?'#142018':'#fff'}
function section(title,ic,html){return '<section class="panel brand-section"><div class="brand-section-head"><span>'+icon(ic,20)+'</span><h2>'+esc(title)+'</h2></div>'+html+'</section>'}
const styles=Object.entries(FONT_STYLES);
const swatches=['#c8a86b','#e1e1df','#9a6048','#a6bead','#8ba9cc','#d15950'];
export function renderBrandEditor(t,readonly){
 const b=t.branding,design=brandDesign(b),department=design.department;
 return '<div class="branding-grid brand-studio"><form id="branding-form" class="brand-form">'+
 section('Identidad y contacto','store',field('Nombre del negocio','name',t.name,'text','required maxlength="70"')+
 '<div class="form-grid">'+departmentField(department)+field('WhatsApp internacional','whatsapp',b.whatsapp,'tel','placeholder="505XXXXXXXX" maxlength="20"')+'</div>'+
 field('Ciudad, barrio o dirección (opcional)','location',locationDetail(b.location,department),'text','maxlength="120" placeholder="Ej. Sébaco, costado del parque"')+mediaField('Logo de la barbería','logo',b.logo,'logo'))+
 section('Portada y contenido','globe',field('Titular principal','headline',b.headline,'text','required maxlength="100"')+
 textArea('Descripción','description',b.description,'maxlength="300"')+field('Texto de reserva','cta',design.cta,'text','required maxlength="35"')+
 mediaField('Imagen de portada','hero',b.hero,'hero')+mediaField('Foto del local (sección Visítanos)','visitImage',design.visitImage))+
 section('Dirección visual','settings','<div class="field"><span>Tipografía de títulos</span><div class="font-options">'+styles.map(([key,label])=>'<label class="font-choice face-'+key+'"><input type="radio" name="font" value="'+key+'" '+(design.font===key?'checked':'')+'><span><b>Aa</b><small>'+esc(label)+'</small></span></label>').join('')+'</div></div>'+
 '<div class="form-grid">'+select('Tema','theme',[['dark','Oscuro'],['light','Claro']],b.theme)+select('Composición de portada','layout',Object.entries(HERO_STYLES),design.layout)+'</div>'+
 '<div class="field"><span>Color de marca</span><div class="brand-colors">'+swatches.map(color=>'<button type="button" class="brand-swatch" data-color="'+color+'" style="--swatch:'+color+'" aria-label="Color '+color+'"></button>').join('')+'<label class="brand-custom-color"><input type="color" name="accent" value="'+validAccent(b.accent)+'" aria-label="Color personalizado"></label></div></div>'+
 '<div class="brand-toggles">'+checkbox('Carrusel de estilos','gallery',design.gallery)+checkbox('Gotas ambientales','water',design.water)+'</div>')+
 '<div class="brand-save">'+btn('Guardar y publicar','type="submit" '+(readonly?'disabled':''),'primary','check')+'</div></form>'+
 '<aside class="site-preview brand-preview"><div class="site-preview-header"><strong>Vista previa</strong><div class="device-switch" role="group" aria-label="Dispositivo"><button type="button" data-device="desktop" aria-pressed="true" title="Computadora">'+icon('dashboard',18)+'</button><button type="button" data-device="mobile" aria-pressed="false" title="Celular">'+icon('mobile',18)+'</button></div></div>'+
 '<div class="brand-preview-stage"><div id="brand-preview-render"></div></div>'+btn('Copiar dirección','data-copy-shop','outline small','link')+'</aside></div>';
}
export function bindBrandEditor(form,slug,readonly,save){
 bindMedia(form);
 const preview=$('#brand-preview-render');
 function update(){
  const p=formData(form),design=brandDesign({...p,gallery:form.elements.gallery.checked,water:form.elements.water.checked});
  const accent=validAccent(p.accent),logo=safeImage(p.logo),hero=assetPhoto(safeImage(p.hero)||pic(7518746,1600));
  const place=placeLabel(design.department,p.location),name=p.name||'Tu barbería';
  preview.className='brand-mini face-'+design.font+' layout-'+design.layout+(p.theme==='light'?' mini-light':'');
  preview.style.setProperty('--mini-accent',accent);preview.style.setProperty('--mini-on-accent',contrast(accent));
  preview.innerHTML='<div class="mini-nav">'+(logo?'<img src="'+esc(assetPhoto(logo))+'" alt="">':'<span>'+esc(name[0])+'</span>')+'<strong>'+esc(name)+'</strong><i>'+icon('calendar',16)+'</i></div>'+
   '<div class="mini-hero"><img src="'+esc(hero)+'" alt=""><div class="mini-copy"><small>'+esc(place||'Tu ubicación')+'</small><h3>'+publicHeadline(p.headline)+'</h3><p>'+esc(p.description)+'</p><b>'+esc(design.cta)+' '+icon('calendar',13)+'</b></div></div>'+
   '<div class="mini-body"><h4>'+ (design.gallery?'Encuentra tu estilo.':'Servicios')+'</h4><div><span></span><span></span><span></span></div></div>';
  for(const swatch of $$('[data-color]',form))swatch.setAttribute('aria-pressed',String(swatch.dataset.color.toLowerCase()===accent.toLowerCase()));
 }
 form.oninput=update;form.onchange=update;
 for(const swatch of $$('[data-color]',form))swatch.onclick=()=>{form.elements.accent.value=swatch.dataset.color;update()};
 for(const b of $$('[data-device]'))b.onclick=()=>{for(const x of $$('[data-device]'))x.setAttribute('aria-pressed',String(x===b));preview.parentElement.classList.toggle('device-mobile',b.dataset.device==='mobile')};
 if(readonly){for(const el of $$('input,select,textarea,button',form))el.disabled=true}
 form.onsubmit=async e=>{
  e.preventDefault();if(readonly)return;
  const button=$('[type=submit]',form);button.disabled=true;
  try{await saveMedia(form,slug);const {name,...branding}=formData(form);branding.gallery=form.elements.gallery.checked;branding.water=form.elements.water.checked;await save({name,branding})}
  catch(err){toast(err.message,true)}finally{if(button.isConnected)button.disabled=false}
 };
 update();
}
