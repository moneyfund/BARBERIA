import {api,getMode} from './client.js';
import {safeImage} from './model.js';
import {$,$$,esc,icon,assetPhoto,toast} from './ui.js';

const uploadIcon='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/></svg>';
export function mediaField(label,name,value='',kind='photo'){
 const src=safeImage(value),local=src.startsWith('data:');
 return '<div class="media-field field" data-media="'+esc(name)+'" data-kind="'+esc(kind)+'"><span>'+esc(label)+'</span><div class="media-box">'+
 '<div class="media-thumb '+(kind==='logo'?'media-logo':kind==='avatar'?'media-avatar':'')+'">'+
 '<img alt="" '+(src?'src="'+esc(assetPhoto(src))+'"':'hidden')+'><span '+(src?'hidden':'')+'>'+icon(kind==='avatar'?'user':'globe',24)+'</span></div>'+
 '<div class="media-options"><label class="btn outline small media-pick">'+uploadIcon+' Subir imagen<input type="file" class="media-file" accept="image/jpeg,image/png,image/webp"></label>'+
 '<small>JPG, PNG o WebP · hasta 12 MB</small><button type="button" class="media-remove" '+(src?'':'hidden')+'>Quitar imagen</button></div></div>'+
 '<input type="hidden" name="'+esc(name)+'" value="'+esc(src)+'"><details class="media-link"><summary>Usar enlace externo</summary><input type="url" class="media-url" placeholder="https://…" aria-label="URL de '+esc(label)+'" value="'+esc(local?'':src)+'"></details>'+
 '<small class="media-status" role="status"></small></div>';
}
function show(root,src){
 const img=$('.media-thumb img',root),placeholder=$('.media-thumb span',root);
 img.hidden=!src;placeholder.hidden=!!src;
 if(src){delete img.dataset.fallback;img.src=assetPhoto(src)}else img.removeAttribute('src');
 $('.media-remove',root).hidden=!src;
}
async function optimize(file,kind){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('Selecciona una imagen JPG, PNG o WebP de hasta 12 MB.');
 const url=URL.createObjectURL(file);
 try{
  const photo=new Image();photo.src=url;await photo.decode();
  if(!photo.naturalWidth||!photo.naturalHeight||photo.naturalWidth*photo.naturalHeight>45000000)throw Error('La resolución de la imagen es demasiado grande.');
  const isDemo=getMode()==='demo',limit=isDemo?220000:690000;
  let max=kind==='logo'?600:kind==='avatar'?720:kind==='hero'?1600:1200;
  if(isDemo)max=Math.min(max,1000);
  let quality=.86;
  for(let i=0;i<9;i++){
   const scale=Math.min(1,max/Math.max(photo.naturalWidth,photo.naturalHeight));
   const c=document.createElement('canvas');c.width=Math.max(1,Math.round(photo.naturalWidth*scale));c.height=Math.max(1,Math.round(photo.naturalHeight*scale));
   const ctx=c.getContext('2d');if(!ctx)throw Error('No se pudo preparar la imagen.');
   ctx.drawImage(photo,0,0,c.width,c.height);
   let data=c.toDataURL('image/webp',quality);
   if(!data.startsWith('data:image/webp')&&kind!=='logo'){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);data=c.toDataURL('image/jpeg',quality)}
   if(/^data:image\/(webp|png|jpeg);base64,/.test(data)&&data.length*0.75<=limit)return data;
   quality=Math.max(.55,quality-.08);max=Math.round(max*.8);
  }
  throw Error('No pudimos reducir la imagen. Prueba una de menor tamaño.');
 }finally{URL.revokeObjectURL(url)}
}
export function bindMedia(form){
 for(const root of $$('[data-media]',form)){
  const file=$('.media-file',root),hidden=$('input[type=hidden]',root),url=$('.media-url',root),status=$('.media-status',root),remove=$('.media-remove',root);
  let seq=0;
  const change=src=>{hidden.value=src;show(root,src);hidden.dispatchEvent(new Event('input',{bubbles:true}))};
  file.onchange=async()=>{
   if(!file.files?.[0])return;const n=++seq;root.dataset.busy='1';status.textContent='Preparando imagen…';
   try{const data=await optimize(file.files[0],root.dataset.kind);if(n!==seq||!root.isConnected)return;change(data);url.value='';status.textContent='Imagen lista para guardar.'}
   catch(e){if(n===seq){status.textContent=e.message;toast(e.message,true)}}
   finally{if(n===seq)delete root.dataset.busy;file.value=''}
  };
  url.oninput=()=>{seq++;delete root.dataset.busy;const value=url.value.trim();const src=safeImage(value);url.setCustomValidity(value&&!src?'Introduce una URL HTTPS válida.':'');if(value&&!src)return;change(src);status.textContent=''};
  remove.onclick=()=>{seq++;delete root.dataset.busy;url.value='';url.setCustomValidity('');file.value='';change('');status.textContent=''};
 }
}
export async function saveMedia(form,slug){
 if($('[data-busy]',form))throw Error('Espera a que la imagen termine de prepararse.');
 for(const root of $$('[data-media]',form)){
  const input=$('input[type=hidden]',root),value=input.value;
  if(!value.startsWith('data:')||getMode()==='demo')continue;
  const match=value.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if(!match)throw Error('Imagen no válida.');
  const status=$('.media-status',root);status.textContent='Subiendo imagen…';
  try{const {url}=await api('upload',{slug,mime:match[1],content:match[2]});if(!safeImage(url))throw Error('No se recibió la dirección de la imagen.');input.value=url;show(root,url);$('.media-url',root).value=url;status.textContent='Imagen subida.'}
  catch(e){status.textContent=e.message;throw e}
 }
}
