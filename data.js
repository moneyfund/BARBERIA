export const config=window.FERRO_CONFIG;
export const pexels=(id,w=900)=>'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w='+w;
export const hero=pexels(7518746,1800);
export const studio=pexels(34865582,1400);
export const cutOptions=[
 {id:'low',name:'Low Fade',category:'Degradados',description:'Degradado bajo con transición limpia y volumen superior.',image:'https://cdn.shopify.com/s/files/1/0029/0868/4397/files/Low-Fade-Pompadour_600x600.webp?v=1750682896',source:'https://forteseries.com/blogs/hairstyles/low-fade',minutes:45,price:250},
 {id:'taper',name:'Taper Fade',category:'Degradados',description:'Acabado gradual en patillas y nuca, conservando el largo natural.',image:'https://i0.wp.com/therighthairstyles.com/wp-content/uploads/2015/09/16-traditional-tapering.jpg?ssl=1&w=500',source:'https://therighthairstyles.com/taper-fade-cuts-for-men/',minutes:45,price:250},
 {id:'crop',name:'French Crop',category:'Texturizados',description:'Flequillo corto, textura superior y laterales definidos.',image:'https://i.pinimg.com/1200x/d8/7c/c1/d87cc1af0826b036eb5f2fdaef409648.jpg',source:'https://www.pinterest.com/pin/151996556168675843/',minutes:45,price:250},
 {id:'classic',name:'Side Part',category:'Clásicos',description:'Raya lateral y silueta tradicional peinada con precisión.',image:'https://homme.mx/wp-content/uploads/2023/10/5-cortes-de-pelo-clasicos-que-nunca-pasaran-de-moda-peinado-de-lado-homme-luxury-barbers-01.jpg',source:'https://homme.mx/5-cortes-de-pelo-clasicos-que-nunca-pasaran-de-moda/',minutes:30,price:220},
 {id:'pompadour',name:'Pompadour',category:'Clásicos',description:'Volumen frontal peinado hacia atrás con un acabado impecable.',image:'https://mensflair.com/wp-content/uploads/2023/02/pompadour-drop-fade-768x960.jpg',source:'https://mensflair.com/low-skin-fade-haircuts/',minutes:45,price:280}
];
export const services=[
 {id:'signature',name:'Corte Signature',category:'Cabello',description:'Consulta de estilo, corte a tijera o máquina, lavado y peinado.',minutes:45,price:250,image:pexels(7518746),source:'https://www.pexels.com/photo/a-man-getting-a-haircut-in-a-barbershop-7518746/'},
 {id:'beard',name:'Perfilado de barba',category:'Barba',description:'Definición de contornos, simetría y acabado con aceite.',minutes:30,price:150,image:pexels(19287848),source:'https://www.pexels.com/photo/close-up-of-a-man-getting-his-beard-trimmed-at-a-barbershop-19287848/'},
 {id:'shave',name:'Afeitado clásico',category:'Rituales',description:'Toalla caliente, navaja y loción calmante.',minutes:30,price:180,image:pexels(5568407),source:'https://www.pexels.com/photo/a-barber-shaving-a-man-s-beard-5568407/'},
 {id:'full',name:'Ritual completo',category:'Experiencia',description:'Corte, arreglo de barba, lavado y styling.',minutes:75,price:400,image:pexels(4625641),source:'https://www.pexels.com/photo/a-man-sitting-on-a-barber-chair-4625641/'},
 {id:'kids',name:'Corte infantil',category:'Cabello',description:'Corte a máquina y tijera adaptado a los más pequeños.',minutes:30,price:180},
 {id:'styling',name:'Lavado y styling',category:'Cabello',description:'Lavado, secado y peinado con producto de acabado.',minutes:30,price:120}
];
export const allServices=[...services,...cutOptions];
export const byService=id=>allServices.find(x=>x.id===id);
export const money=n=>config.currency+' '+n;
export const dateKey=(date=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:config.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
export const parseDate=d=>new Date(d+'T12:00:00');
export const dayText=(d,options={weekday:'long',day:'numeric',month:'long'})=>parseDate(d).toLocaleDateString('es-NI',options);
export function plusDays(d,n){const x=parseDate(d);x.setDate(x.getDate()+n);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')}
export const minutes=t=>Number(t.split(':')[0])*60+Number(t.split(':')[1]);
export const formatTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
export function load(key,fallback){try{return JSON.parse(localStorage.getItem('ferro.'+key))??fallback}catch{return fallback}}
export function save(key,value){localStorage.setItem('ferro.'+key,JSON.stringify(value));window.dispatchEvent(new Event('ferro:update'))}
export const getSchedule=()=>load('schedule',config.schedule);
export const getAppointments=()=>load('appointments',[]);
export function isOpen(date,schedule=getSchedule()){return schedule.days.includes(parseDate(date).getDay())}
export function getSlots(date,serviceId,appointments=getAppointments(),schedule=getSchedule(),checkPast=true){
 const service=byService(serviceId);if(!service||!isOpen(date,schedule))return [];
 const result=[];const now=new Date();const today=dateKey(now);const current=new Intl.DateTimeFormat('en-GB',{timeZone:config.timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
 for(let t=minutes(schedule.open);t+service.minutes<=minutes(schedule.close);t+=schedule.step){
  const end=t+service.minutes;const blocked=appointments.some(a=>a.date===date&&['pending','approved'].includes(a.status)&&t<minutes(a.time)+(a.duration||byService(a.service)?.minutes||30)&&end>minutes(a.time));
  const past=checkPast&&(date<today||(date===today&&t<=minutes(current)));
  result.push({time:formatTime(t),available:!blocked&&!past});
 }return result;
}
export const statusLabel={pending:'Pendiente',approved:'Confirmada',rejected:'Rechazada',completed:'Completada'};
export function addAppointment(data){
 const service=byService(data.service);if(!service||!data.name.trim()||!/^\+?[\d\s()-]{7,20}$/.test(data.phone))throw Error('Revisa el nombre y el número de teléfono.');
 const list=getAppointments();if(!getSlots(data.date,data.service,list).some(s=>s.time===data.time&&s.available))throw Error('Ese horario ya no está disponible. Elige otro.');
 const appointment={...data,id:crypto.randomUUID(),duration:service.minutes,price:service.price,status:'pending',createdAt:new Date().toISOString()};save('appointments',[appointment,...list]);return appointment;
}
export function updateAppointment(id,status){const list=getAppointments();const a=list.find(x=>x.id===id);if(!a)return;if(status==='approved'&&!getSlots(a.date,a.service,list.filter(x=>x.id!==id),getSchedule(),false).some(s=>s.time===a.time&&s.available))throw Error('El horario está ocupado o fuera de la jornada laboral.');save('appointments',list.map(x=>x.id===id?{...x,status}:x))}
export function whatsappLink(number,message){return 'https://wa.me/'+number.replace(/\D/g,'')+'?text='+encodeURIComponent(message)}
