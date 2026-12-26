export const PLANS = {
 essential:{name:'Essential',price:15,barbers:1,branches:1,features:['Web personalizada','Agenda en línea','Catálogo de servicios','WhatsApp']},
 professional:{name:'Professional',price:29,barbers:8,branches:1,features:['Todo lo de Essential','Hasta 8 profesionales','CRM y control de ingresos','Roles de equipo']},
 elite:{name:'Elite',price:49,barbers:30,branches:5,features:['Todo lo de Professional','Hasta 30 profesionales','Hasta 5 sucursales','Reportes y gestión avanzada']}
};
export const STATUS={pending:'Pendiente',approved:'Confirmada',rejected:'Rechazada',completed:'Completada',cancelled:'Cancelada'};
export const ACTIVE=['pending','approved','completed'];
export const TZ='America/Managua';
export const pic=(id,w=1000)=>'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w='+w;
export const DEFAULT_SERVICES=[
 {id:'signature',name:'Corte Signature',description:'Consulta, corte preciso a máquina o tijera y acabado profesional.',price:250,duration:45,image:pic(7447152),active:true,category:'Cabello'},
 {id:'fade',name:'Fade & degradado',description:'Transición progresiva, contornos definidos y terminación a detalle.',price:280,duration:45,image:pic(7447132),active:true,category:'Cabello'},
 {id:'beard',name:'Perfilado de barba',description:'Simetría, contorno y acabado con productos de cuidado.',price:150,duration:30,image:pic(19287848),active:true,category:'Barba'},
 {id:'ritual',name:'Afeitado clásico',description:'Toalla caliente, navaja y loción calmante.',price:180,duration:30,image:pic(5568407),active:true,category:'Barba'},
 {id:'full',name:'Corte + barba',description:'El ritual completo: corte, barba, lavado y styling.',price:400,duration:75,image:pic(4625641),active:true,category:'Experiencia'},
 {id:'kids',name:'Corte infantil',description:'Una atención cómoda y paciente para los pequeños.',price:180,duration:30,image:pic(7697364),active:true,category:'Cabello'}
];
export const DEFAULT_SCHEDULE={days:[1,2,3,4,5,6],open:'09:00',close:'19:00'};
export const isSlug=s=>typeof s==='string'&&/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$/.test(s)&&s.length>=3&&!['admin','dashboard','control','api','shop','studio','ferro-demo'].includes(s);
export function slugify(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)}
export function today(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
export function nowTime(now=new Date()){return new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now)}
export function shiftDate(d,n){const a=new Date(d+'T12:00:00Z');a.setUTCDate(a.getUTCDate()+n);return a.toISOString().slice(0,10)}
export function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d}
export function dateText(d,options={weekday:'short',day:'numeric',month:'short'}){return new Date(d+'T12:00:00Z').toLocaleDateString('es-NI',{timeZone:'UTC',...options})}
export function tm(t){return Number(t.slice(0,2))*60+Number(t.slice(3))}
export function hh(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
export function validTime(t){return typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)}
export const overlaps=(a,b,c,d)=>a<d&&c<b;
export function usable(t,now=Date.now()){return t.status==='active'||(t.status==='trial'&&Number(t.trialEnd)>now)}
export function limits(t){return PLANS[t.plan]||PLANS.essential}
export function getSlots(tenant,{date,serviceId,barberId},locks=[],now=new Date()){
 if(!validDate(date)||date<today(now)||date>shiftDate(today(now),60)||!usable(tenant,now.getTime()))return [];
 const s=tenant.services.find(x=>x.id===serviceId&&x.active),b=tenant.barbers.find(x=>x.id===barberId&&x.active);
 if(!s||!b||!tenant.branches.some(x=>x.id===b.branchId&&x.active))return [];
 const sc=tenant.schedule;
 if(!sc.days.includes(new Date(date+'T12:00:00Z').getUTCDay()))return [];
 const out=[];
 for(let n=tm(sc.open);n+s.duration<=tm(sc.close);n+=15){
  const past=date===today(now)&&n<=tm(nowTime(now));
  if(!past&&!locks.some(x=>ACTIVE.includes(x.status)&&overlaps(n,n+s.duration,tm(x.time),tm(x.time)+x.duration)))out.push(hh(n));
 }
 return out;
}
export function transitionAllowed(before,after){return ({pending:['approved','rejected','cancelled'],approved:['completed','cancelled'],rejected:[],cancelled:[],completed:[]}[before]||[]).includes(after)}
export const DEPARTMENTS=['Boaco','Carazo','Chinandega','Chontales','Costa Caribe Norte','Costa Caribe Sur','Estelí','Granada','Jinotega','León','Madriz','Managua','Masaya','Matagalpa','Nueva Segovia','Río San Juan','Rivas'];
export const FONT_STYLES={editorial:'Editorial',modern:'Moderna',classic:'Clásica',bold:'Urbana'};
export const HERO_STYLES={editorial:'Editorial',center:'Centrada'};
export function departmentOf(value){
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const v=norm(value);return DEPARTMENTS.find(d=>v===norm(d)||v.includes(norm(d)+',')||v.includes(norm(d)+' ·'))||'';
}
export function locationDetail(value,department){
 const v=cleanText(value,140);
 return !v||v==='Nicaragua'||v===department||v===department+', Nicaragua'||v===department+' · Nicaragua'?'':v;
}
export function placeLabel(department,detail){
 const d=DEPARTMENTS.includes(department)?department:'',v=locationDetail(detail,d);
 return [v,d].filter(Boolean).join(' · ');
}
export function brandDesign(b={}){
 return {font:Object.hasOwn(FONT_STYLES,b.font)?b.font:'editorial',layout:Object.hasOwn(HERO_STYLES,b.layout)?b.layout:'editorial',
  cta:cleanText(b.cta,35)||'Reservar cita',gallery:b.gallery!==false,water:b.water!==false,
  department:DEPARTMENTS.includes(b.department)?b.department:departmentOf(b.location),
  visitImage:safeImage(b.visitImage)};
}
export function safeImage(s){
 // Only the local browser demo can contain small, canvas-generated raster images.
 if(typeof window!=='undefined'&&typeof s==='string'&&s.length<=1000000&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(s))return s;
 try{const u=new URL(s);return s.length<=2048&&u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
}
export function cleanText(v,max=120){return String(v??'').trim().slice(0,max)}
export function normalizePhone(v){const d=String(v??'').replace(/\D/g,'');return d.length===8?'505'+d:d}
export function makeTenant({slug,name,plan='professional',ownerUid='',ownerEmail='',department='',now=Date.now()}){
 return {slug,name:cleanText(name,70),ownerUid,ownerEmail,plan:Object.hasOwn(PLANS,plan)?plan:'professional',status:'trial',createdAt:now,trialEnd:now+14*864e5,
  branding:{headline:'El estilo es actitud.',description:'Cortes de precisión. Una experiencia hecha a tu medida.',accent:'#c8a86b',hero:pic(7518746,1600),logo:'',theme:'dark',whatsapp:'',location:'',department:DEPARTMENTS.includes(department)?department:'',font:'editorial',layout:'editorial',cta:'Reservar cita',gallery:true,water:true,visitImage:''},
  schedule:{...DEFAULT_SCHEDULE,days:[...DEFAULT_SCHEDULE.days]},services:DEFAULT_SERVICES.map(x=>({...x})),barbers:[{id:'barber-1',name:'Profesional principal',specialty:'Cortes y barba',branchId:'main',image:'',active:true}],branches:[{id:'main',name:'Sede principal',address:'',department:DEPARTMENTS.includes(department)?department:'',active:true}],planRequest:null};
}
export function publicTenant(t){return {slug:t.slug,name:t.name,branding:t.branding,schedule:t.schedule,services:t.services.filter(x=>x.active),barbers:t.barbers.filter(x=>x.active),branches:t.branches.filter(x=>x.active),status:t.status,trialEnd:t.trialEnd}}
export function validateBooking(t,p,locks,now=new Date()){
 const name=cleanText(p.name,80),phone=normalizePhone(p.phone);
 if(name.length<2||phone.length<8||phone.length>15)throw Error('Introduce un nombre y teléfono válidos.');
 if(!getSlots(t,p,locks,now).includes(p.time))throw Error('Ese horario ya no está disponible.');
 const s=t.services.find(x=>x.id===p.serviceId),b=t.barbers.find(x=>x.id===p.barberId);
 return {name,phone,notes:cleanText(p.notes,250),date:p.date,time:p.time,serviceId:s.id,serviceName:s.name,barberId:b.id,barberName:b.name,branchId:b.branchId,duration:s.duration,price:s.price,status:'pending',createdAt:now.getTime()};
}
export function metrics(appts,date=today()){
 const month=date.slice(0,7),done=appts.filter(a=>a.status==='completed'&&a.date.startsWith(month));
 return {today:appts.filter(a=>a.date===date&&['pending','approved'].includes(a.status)).length,pending:appts.filter(a=>a.status==='pending').length,confirmed:appts.filter(a=>a.status==='approved').length,clients:new Set(appts.map(a=>a.phone)).size,revenue:done.reduce((sum,a)=>sum+a.price,0),completed:done.length};
}
