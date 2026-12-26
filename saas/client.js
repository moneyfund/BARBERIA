import {PLANS,makeTenant,publicTenant,usable,getSlots,validateBooking,transitionAllowed,today,shiftDate,isSlug,limits,cleanText,normalizePhone,safeImage,pic,brandDesign,DEPARTMENTS} from './model.js';
const KEY='ferro.saas.demo.v2';
let mode='loading',appAuth=null,authMod=null,appCheck=null,checkMod=null,currentUser=null,config=null;
const uid=()=>crypto.randomUUID();
const seed=()=>{
 const a=makeTenant({slug:'ferro',name:'FERRO Barber Studio',plan:'professional',ownerEmail:'demo@example.invalid'}),b=makeTenant({slug:'distrito',name:'Distrito Barber Club',plan:'essential',ownerEmail:'demo2@example.invalid'});
 a.status='active';a.branding.location='Matagalpa, Nicaragua';a.barbers=[{id:'barber-1',name:'Mateo',specialty:'Degradados y clásicos',branchId:'main',active:true},{id:'barber-2',name:'Adrián',specialty:'Barba y styling',branchId:'main',active:true},{id:'barber-3',name:'Lucas',specialty:'Corte y asesoría',branchId:'main',active:true}];b.branding={...b.branding,accent:'#80a9bd',headline:'TU CORTE. TU REGLA.',theme:'dark',hero:pic(4625641,1600),location:'Managua, Nicaragua'};
 const d=today(),next=shiftDate(d,1);const demoClients=['Cliente demo A','Cliente demo B','Cliente demo C','Cliente demo D','Cliente demo E','Cliente demo F'];
 const appointments=demoClients.map((name,i)=>{const s=a.services[i%a.services.length],barber=a.barbers[i%3],past=i>2,date=past?shiftDate(d,-i):i===2?next:d;return {id:'sample-'+i,name,phone:'5050000000'+i,notes:'Datos ficticios de demostración',date,time:i===0?'10:00':i===1?'11:00':i===2?'09:00':'14:00',serviceId:s.id,serviceName:s.name,barberId:barber.id,barberName:barber.name,branchId:'main',price:s.price,duration:s.duration,status:past?'completed':i===1?'approved':'pending',createdAt:Date.now()-i*60000}});
 return {tenants:{ferro:a,distrito:b},appointments:{ferro:appointments,distrito:[]}};
};
function readDemo(){try{let d=JSON.parse(localStorage.getItem(KEY));if(d?.tenants)return d}catch{}const d=seed();writeDemo(d);return d}
function writeDemo(d){try{localStorage.setItem(KEY,JSON.stringify(d))}catch{throw Error('El almacenamiento de la demo está lleno. Reduce el tamaño de las imágenes o utiliza una cuenta real.')}}
const err=m=>{throw Error(m)};
const demoOwns=t=>!!t&&!['ferro','distrito'].includes(t.slug);

function demoApi(action,p={}){
 const d=readDemo(),t=d.tenants[p.slug],as=d.appointments[p.slug]||[],now=Date.now();
 if(action==='workspaces')return {workspaces:Object.values(d.tenants).filter(demoOwns).map(t=>({slug:t.slug,name:t.name,role:'owner',plan:t.plan,status:t.status})),platform:false,user:{name:'Mi cuenta de prueba',email:'demo@example.invalid'}};
 if(action==='create'){if(!isSlug(p.slug)||d.tenants[p.slug])err('La dirección no está disponible.');if(!p.name.trim())err('Nombre requerido.');d.tenants[p.slug]=makeTenant(p);d.appointments[p.slug]=[];writeDemo(d);return {slug:p.slug}}
 if(action.startsWith('platform'))err('Acceso exclusivo de administración de plataforma.');
 if(!t)err('Barbería no encontrada en esta sesión de demostración.');
 if(action==='shop')return {shop:publicTenant(t),available:usable(t)};
 if(action==='slots')return {slots:getSlots(t,p,as.filter(a=>a.date===p.date&&a.barberId===p.barberId))};
 if(action==='book'){const a=validateBooking(t,p,as.filter(a=>a.date===p.date&&a.barberId===p.barberId));a.id=uid();as.unshift(a);d.appointments[p.slug]=as;writeDemo(d);return {booking:a}}
 if(!demoOwns(t))err('No tienes acceso a este espacio.');
 if(action==='upload'){if(!usable(t))err('La membresía requiere renovación.');const url='data:'+p.mime+';base64,'+p.content;if(!safeImage(url))err('Imagen no válida o demasiado grande.');return {url}}
 if(action==='dashboard')return {tenant:t,member:{role:'owner',name:'Demo'},appointments:as,members:[{id:'demo-owner',name:'Propietario de prueba',email:'demo@example.invalid',role:'owner',active:true}]};
 if(action==='planRequest')t.planRequest={plan:p.plan,at:now};
 else {if(!usable(t))err('La membresía requiere renovación.');if(action==='appointmentStatus'){const a=as.find(a=>a.id===p.id);if(!a||!transitionAllowed(a.status,p.status))err('Estado inválido.');if(p.status==='completed'&&a.date>today())err('No puedes completar una cita futura.');a.status=p.status}
 else if(action==='branding'){t.name=cleanText(p.name,70);t.branding={...p.branding,...brandDesign(p.branding),hero:safeImage(p.branding.hero)||t.branding.hero,logo:safeImage(p.branding.logo),whatsapp:normalizePhone(p.branding.whatsapp)}}
 else if(action==='schedule'){if(!p.days.length||p.open>=p.close)err('Horario inválido.');t.schedule={days:p.days,open:p.open,close:p.close}}
 else if(['service','barber','branch'].includes(action)){const key={service:'services',barber:'barbers',branch:'branches'}[action];const a={...p,id:p.id||uid()};delete a.slug;if(key==='barbers'||key==='services')a.image=safeImage(a.image);if(key==='branches'&&!DEPARTMENTS.includes(a.department))a.department='';
  if(!a.name?.trim())err('Nombre requerido.');const list=[...t[key].filter(x=>x.id!==a.id),a];if(key==='barbers'&&list.filter(x=>x.active).length>limits(t).barbers)err('Límite de profesionales del plan.');if(key==='branches'&&list.filter(x=>x.active).length>limits(t).branches)err('Límite de sucursales del plan.');if(key==='branches'&&!a.active&&t.barbers.some(b=>b.active&&b.branchId===a.id))err('Reasigna sus profesionales primero.');t[key]=list}
 else if(action==='invite'||action==='acceptInvite'||action==='memberRevoke')err('Las invitaciones reales requieren Firebase y una cuenta verificada.');
 else err('Acción no disponible.');
 }
 writeDemo(d);return {ok:true};
}
export async function init({marketing=false}={}){
 const r=await fetch('/api/ferro?action=config',{cache:'no-store'});if(!r.ok)throw Error('No se pudo comprobar el servicio.');config=await r.json();mode=config.mode;
 if(mode==='demo')return {mode,user:null};
 if(mode!=='live')throw Error('Configuración de Firebase incompleta.');
 if(marketing)return {mode,user:null};
 const base='https://www.gstatic.com/firebasejs/11.10.0/';
 const [app,auth]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]);authMod=auth;
 const firebase=app.initializeApp(config.firebase);appAuth=auth.getAuth(firebase);
 if(config.appCheckSiteKey){checkMod=await import(base+'firebase-app-check.js');appCheck=checkMod.initializeAppCheck(firebase,{provider:new checkMod.ReCaptchaEnterpriseProvider(config.appCheckSiteKey),isTokenAutoRefreshEnabled:true});}
 await new Promise((resolve,reject)=>{const off=auth.onAuthStateChanged(appAuth,u=>{currentUser=u;off();resolve()},reject)});
 auth.onAuthStateChanged(appAuth,u=>currentUser=u);
 return {mode,user:currentUser};
}
export const getMode=()=>mode;
export const getUser=()=>currentUser;
export async function signIn(){if(mode==='demo')return;const res=await authMod.signInWithPopup(appAuth,new authMod.GoogleAuthProvider());currentUser=res.user;return currentUser}
export async function signOut(){if(mode==='live')await authMod.signOut(appAuth);currentUser=null}
const READ=new Set(['shop','slots','workspaces','dashboard','platformList']);
export async function api(action,p={}){
 if(mode==='demo')return demoApi(action,p);
 if(mode!=='live')throw Error('Servicio no disponible.');
 const read=READ.has(action),params=new URLSearchParams({action});
 if(read)for(const [k,v] of Object.entries(p))if(v!=null)params.set(k,String(v));
 const headers={'Content-Type':'application/json'};if(currentUser)headers.Authorization='Bearer '+await currentUser.getIdToken();
 if(action==='book'&&appCheck)headers['X-Firebase-AppCheck']=(await checkMod.getToken(appCheck,false)).token;
 const r=await fetch('/api/ferro?'+params,{method:read?'GET':'POST',headers,...(read?{}:{body:JSON.stringify(p)})});const j=await r.json();if(!r.ok)throw Error(j.error||'No se pudo completar la acción.');return j;
}
