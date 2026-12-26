import {createHash,randomUUID,randomBytes} from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
import {PLANS,isSlug,makeTenant,publicTenant,usable,limits,getSlots,validateBooking,transitionAllowed,today,shiftDate,validDate,validTime,tm,cleanText,normalizePhone,safeImage,DEPARTMENTS,brandDesign} from '../saas/model.js';
const env=process.env;
const configured=()=>['PROJECT_ID','API_KEY','AUTH_DOMAIN','APP_ID','CLIENT_EMAIL','PRIVATE_KEY'].every(k=>Boolean(env['FERRO_FIREBASE_'+k]));
const credentials=()=>({projectId:env.FERRO_FIREBASE_PROJECT_ID,clientEmail:env.FERRO_FIREBASE_CLIENT_EMAIL,privateKey:env.FERRO_FIREBASE_PRIVATE_KEY?.replace(/\\n/g,'\n')});
let sdkPromise;
async function sdk(){
 if(!sdkPromise)sdkPromise=(async()=>{
  // Use Firebase Admin's supported CommonJS entrypoints explicitly. Vercel's function bundler can otherwise resolve the ESM wrapper as require().
  const {initializeApp,getApps,cert}=require('firebase-admin/app');
  const {getFirestore}=require('firebase-admin/firestore');
  const {getAuth}=require('firebase-admin/auth');
  const {getAppCheck}=require('firebase-admin/app-check');
  const app=getApps()[0]||initializeApp({credential:cert(credentials())});
  return {app,db:getFirestore(app),auth:getAuth(app),appCheck:getAppCheck(app)};
 })().catch(e=>{sdkPromise=null;throw e});
 return sdkPromise;
}
class ApiError extends Error{constructor(status,message){super(message);this.status=status}}
const fail=(s,m)=>{throw new ApiError(s,m)};
const hash=v=>createHash('sha256').update(String(v)).digest('hex');
const idOk=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v);
const tenantRef=(db,slug)=>db.collection('tenants').doc(slug);
const rows=s=>s.docs.map(d=>({id:d.id,...d.data()}));
const getBody=(req,action)=>{let b=req.body;if(typeof b==='string'){try{b=JSON.parse(b)}catch{fail(400,'JSON inválido.')}}if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'Solicitud inválida.');if(JSON.stringify(b).length>(action==='upload'?1050000:40000))fail(413,'Solicitud demasiado grande.');return b};
const checkSlug=slug=>{if(!isSlug(slug))fail(400,'Identificador de barbería inválido.');return slug};
async function identity(req,s){
 const token=(req.headers.authorization||'').match(/^Bearer ([^\s]+)$/)?.[1];
 if(!token)fail(401,'Inicia sesión.');
 try{const u=await s.auth.verifyIdToken(token,true);if(!u.email||u.email_verified!==true)fail(403,'Verifica tu correo electrónico.');return {uid:u.uid,email:u.email.toLowerCase(),name:u.name||u.email.split('@')[0]}}catch(e){if(e instanceof ApiError)throw e;fail(401,'Sesión inválida o expirada.')}
}
async function requirePlatform(db,uid){const d=await db.collection('platformAdmins').doc(uid).get();if(!d.exists||d.data().active!==true)fail(403,'Acceso exclusivo de administración de plataforma.')}
export async function membership(db,slug,user,roles=null,transaction=null){
 const ref=tenantRef(db,checkSlug(slug));const get=p=>transaction?transaction.get(p):p.get();
 const [t,m]=await Promise.all([get(ref),get(ref.collection('members').doc(user.uid))]);
 if(!t.exists||!m.exists||m.data().active!==true)fail(403,'No tienes acceso a este negocio.');
 const role=m.data().role;if(!['owner','manager','barber'].includes(role)||(t.data().plan==='essential'&&role!=='owner')||roles&&!roles.includes(role))fail(403,'Tu rol no permite esta acción.');
 return {ref,tenant:t.data(),member:m.data()};
}
function tenantLive(t){if(!usable(t))fail(409,'La suscripción requiere renovación.')}
function lockId(barber,date){if(!idOk(barber)||!validDate(date))fail(400,'Fecha o profesional inválido.');return barber+'_'+date}
function audit(tx,ref,actor,action,extra={}){tx.set(ref.collection('audit').doc(),{actor,action,at:Date.now(),...extra})}
function validPlan(p){if(!Object.hasOwn(PLANS,p))fail(400,'Plan inválido.');return p}
const arrayUpsert=(xs,item)=>[...xs.filter(x=>x.id!==item.id),item];
function cleanSchedule(p){const days=[...new Set((Array.isArray(p.days)?p.days:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<=6))].sort();if(!days.length||!validTime(p.open)||!validTime(p.close)||tm(p.close)-tm(p.open)<30)fail(400,'Jornada laboral inválida.');return {days,open:p.open,close:p.close}}
function checkedDepartment(v){if(v&&!DEPARTMENTS.includes(v))fail(400,'Selecciona un departamento válido.');return DEPARTMENTS.includes(v)?v:''}
function cleanBrand(p,old){const design=brandDesign({...old,...p});checkedDepartment(p.department);const accent=/^#[0-9a-f]{6}$/i.test(p.accent||'')?p.accent:old.accent;return {...design,headline:cleanText(p.headline,100)||old.headline,description:cleanText(p.description,300),accent,hero:safeImage(p.hero)||old.hero,logo:safeImage(p.logo),theme:p.theme==='light'?'light':'dark',whatsapp:normalizePhone(p.whatsapp).slice(0,15),location:cleanText(p.location,120)}}
function cleanService(p){const price=Number(p.price),duration=Number(p.duration);if(!cleanText(p.name,70)||!Number.isFinite(price)||price<0||price>100000||!Number.isInteger(duration)||duration<15||duration>240||duration%15)fail(400,'Servicio inválido: revisa nombre, precio y duración.');return {id:idOk(p.id)?p.id:randomUUID(),name:cleanText(p.name,70),description:cleanText(p.description,300),category:cleanText(p.category,40)||'Servicios',price:Math.round(price*100)/100,duration,image:safeImage(p.image),active:p.active!==false}}
function cleanBarber(p,t){if(!cleanText(p.name,70)||!t.branches.some(b=>b.id===p.branchId&&b.active))fail(400,'Profesional o sucursal inválidos.');return {id:idOk(p.id)?p.id:randomUUID(),name:cleanText(p.name,70),specialty:cleanText(p.specialty,90),branchId:p.branchId,image:safeImage(p.image),active:p.active!==false}}
function cleanBranch(p){if(!cleanText(p.name,70))fail(400,'Nombre de sucursal requerido.');return {id:idOk(p.id)?p.id:randomUUID(),name:cleanText(p.name,70),address:cleanText(p.address,140),department:checkedDepartment(p.department),active:p.active!==false}}
async function publicGuard(req,s){if(env.FERRO_APP_CHECK_SITE_KEY){const token=req.headers['x-firebase-appcheck'];if(!token)fail(403,'Verificación de seguridad requerida.');try{await s.appCheck.verifyToken(token)}catch{fail(403,'Verificación de seguridad inválida.')}}}
async function publicAction(req,s,action,slug,p){
 const {db}=s;const ref=tenantRef(db,checkSlug(slug));
 if(action==='shop'||action==='slots'){
  const doc=await ref.get();if(!doc.exists)fail(404,'Barbería no encontrada.');const t=doc.data();
  if(action==='shop')return {shop:publicTenant(t),available:usable(t)};
  if(!idOk(p.barberId)||!validDate(p.date)||!idOk(p.serviceId))fail(400,'Fecha o servicio inválido.');
  if(p.date<today()||p.date>shiftDate(today(),60))return {slots:[]};
  const lock=await ref.collection('locks').doc(lockId(p.barberId,p.date)).get();
  return {slots:getSlots(t,p,lock.data()?.items||[])};
 }
 await publicGuard(req,s);
 if(action==='book'){
  const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
  const lref=ref.collection('locks').doc(lockId(p.barberId,p.date)),aref=ref.collection('appointments').doc(),date=today(),ipKey=hash(ip+'|'+date),pref=ref.collection('rate').doc(date+'_'+ipKey);
  const phoneKey=hash(normalizePhone(p.phone)+'|'+date),phref=ref.collection('rate').doc(date+'_'+phoneKey+'-phone');
  const booking=await db.runTransaction(async tx=>{
   const [ts,ls,rs,ps]=await Promise.all([tx.get(ref),tx.get(lref),tx.get(pref),tx.get(phref)]);
   if(!ts.exists)fail(404,'Barbería no encontrada.');const t=ts.data();tenantLive(t);if((rs.data()?.count||0)>=12||(ps.data()?.count||0)>=4)fail(429,'Demasiadas solicitudes. Inténtalo mañana o contacta al negocio.');
   let a;try{a=validateBooking(t,p,ls.data()?.items||[])}catch(e){fail(409,e.message)}
   tx.set(aref,a);const items=[...(ls.data()?.items||[]),{id:aref.id,time:a.time,duration:a.duration,status:a.status}];
   tx.set(lref,{items,date:a.date,barberId:a.barberId});tx.set(pref,{count:(rs.data()?.count||0)+1,expiresAt:new Date(Date.now()+2*864e5)});tx.set(phref,{count:(ps.data()?.count||0)+1,expiresAt:new Date(Date.now()+2*864e5)});
   return {id:aref.id,date:a.date,time:a.time,serviceName:a.serviceName,status:a.status};
  });
  return {booking};
 }
 fail(404,'Acción desconocida.');
}
async function createTenant(db,user,p){
 const slug=checkSlug(p.slug),name=cleanText(p.name,70),plan=validPlan(p.plan||'professional');
 if(name.length<2)fail(400,'Nombre de barbería requerido.');
 const ref=tenantRef(db,slug),u=db.collection('users').doc(user.uid);
 return db.runTransaction(async tx=>{
  const [current,userDoc]=await Promise.all([tx.get(ref),tx.get(u)]);
  if(current.exists)fail(409,'Esta dirección ya está ocupada.');
  if((userDoc.data()?.ownedCount||0)>=3)fail(409,'Límite inicial de tres negocios por cuenta.');
  const t=makeTenant({slug,name,plan,department:checkedDepartment(p.department),ownerUid:user.uid,ownerEmail:user.email});tx.set(ref,t);
  tx.set(ref.collection('members').doc(user.uid),{role:'owner',active:true,email:user.email,name:user.name,createdAt:Date.now()});
  tx.set(u,{ownedCount:(userDoc.data()?.ownedCount||0)+1},{merge:true});
  tx.set(u.collection('workspaces').doc(slug),{slug,role:'owner',name});
  audit(tx,ref,user.uid,'tenant.created');
  return {slug};
 });
}
export async function workspaces(db,user){
 const u=db.collection('users').doc(user.uid);const [w,pa]=await Promise.all([u.collection('workspaces').limit(100).get(),db.collection('platformAdmins').doc(user.uid).get()]);const result=[];
 for(const d of w.docs){const slug=d.id,ref=tenantRef(db,slug);const [t,m]=await Promise.all([ref.get(),ref.collection('members').doc(user.uid).get()]);if(t.exists&&m.data()?.active===true&&['owner','manager','barber'].includes(m.data().role)&&(t.data().plan!=='essential'||m.data().role==='owner'))result.push({slug,name:t.data().name,role:m.data().role,plan:t.data().plan,status:t.data().status});}
 return {workspaces:result,platform:pa.data()?.active===true,user:{email:user.email,name:user.name}};
}
async function acceptInvite(db,user,p){
 const token=p.token;if(typeof token!=='string'||!/^[a-f0-9]{48}$/.test(token))fail(400,'Invitación inválida.');
 const iref=db.collection('invites').doc(hash(token)),u=db.collection('users').doc(user.uid);
 return db.runTransaction(async tx=>{
  const invite=await tx.get(iref),i=invite.data();if(!i||i.used||i.expiresAt<Date.now()||i.email!==user.email)fail(403,'Invitación caducada o no corresponde a tu cuenta.');
  const ref=tenantRef(db,i.slug),mref=ref.collection('members').doc(user.uid);const [ts,ms,accounts]=await Promise.all([tx.get(ref),tx.get(mref),tx.get(ref.collection('members').where('active','==',true))]);
  if(!ts.exists)fail(404,'Negocio no encontrado.');const t=ts.data();tenantLive(t);if(t.plan==='essential')fail(403,'El plan no permite colaboradores.');if(accounts.size>=limits(t).barbers+3)fail(409,'Límite de cuentas del plan.');
  if(ms.exists&&ms.data().active)fail(409,'Tu cuenta ya pertenece a esta barbería.');
  if(i.role==='barber'&&!t.barbers.some(b=>b.id===i.barberId&&b.active))fail(409,'El profesional ya no está activo.');
  tx.set(mref,{role:i.role,barberId:i.barberId||null,active:true,email:user.email,name:user.name,createdAt:Date.now()});
  tx.set(u.collection('workspaces').doc(i.slug),{slug:i.slug,role:i.role,name:t.name});tx.update(iref,{used:true,usedAt:Date.now(),usedBy:user.uid});audit(tx,ref,user.uid,'member.accepted');return {slug:i.slug};
 });
}
// Raster uploads are authorized against the tenant before touching Storage. No
// client may choose its own object path or supply a public ACL.
export function decodeUpload(p){
 const mime=p.mime,content=p.content;
 if(!['image/webp','image/jpeg','image/png'].includes(mime)||typeof content!=='string'||content.length>1000000||content.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(content))fail(400,'Formato de imagen no válido.');
 const bytes=Buffer.from(content,'base64');
 if(bytes.length<16||bytes.length>700000)fail(413,'La imagen optimizada debe pesar menos de 700 KB.');
 const matches=mime==='image/webp'?bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP':mime==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 if(!matches)fail(400,'El contenido no corresponde al formato de imagen.');
 return {bytes,mime,ext:{'image/webp':'webp','image/jpeg':'jpg','image/png':'png'}[mime]};
}
async function uploadImage(s,user,slug,p){
 const {db}=s;const {ref,tenant}=await membership(db,slug,user,['owner','manager']);tenantLive(tenant);
 const {bytes,mime,ext}=decodeUpload(p);
 // Public marketing assets only. Limit daily ingestion and isolate object keys.
 const rate=ref.collection('rate').doc('media_'+today());
 await db.runTransaction(async tx=>{
  const {tenant:t}=await membership(db,slug,user,['owner','manager'],tx);tenantLive(t);
  const n=(await tx.get(rate)).data()?.count||0;
  if(n>=60)fail(429,'Límite diario de imágenes alcanzado. Intenta mañana.');
  tx.set(rate,{count:n+1,expiresAt:new Date(Date.now()+2*864e5)});
 });
 const {getStorage,getDownloadURL}=require('firebase-admin/storage');
 const keys=env.FERRO_FIREBASE_STORAGE_BUCKET?[env.FERRO_FIREBASE_STORAGE_BUCKET]:[env.FERRO_FIREBASE_PROJECT_ID+'.firebasestorage.app',env.FERRO_FIREBASE_PROJECT_ID+'.appspot.com'];
 const path='tenants/'+slug+'/public/'+randomUUID()+'.'+ext;
 for(const bucket of keys){
  const file=getStorage(s.app).bucket(bucket).file(path);
  try{
   await file.save(bytes,{resumable:false,preconditionOpts:{ifGenerationMatch:0},metadata:{contentType:mime,cacheControl:'public, max-age=31536000, immutable',metadata:{firebaseStorageDownloadTokens:randomUUID()}}});
   return {url:await getDownloadURL(file)};
  }catch(e){
   if(Number(e.code)===404)continue;
   console.error('FERRO media:',e?.code||e?.name);
   fail(503,'No se pudo guardar la imagen en Storage. Contacta al administrador de FERRO.');
  }
 }
 fail(503,'Firebase Storage todavía no está habilitado para FERRO. Contacta al administrador.');
}
async function tenantActions(db,user,action,slug,p){
 if(action==='dashboard'){
  const {ref,tenant,member}=await membership(db,slug,user);
  const dateFrom=validDate(p.from)?p.from:shiftDate(today(),-90),dateTo=validDate(p.to)?p.to:shiftDate(today(),60);
  if(dateFrom>dateTo||dateFrom<shiftDate(today(),-365)||dateTo>shiftDate(today(),60))fail(400,'Rango de fechas inválido.');
  let q=ref.collection('appointments').where('date','>=',dateFrom).where('date','<=',dateTo).orderBy('date','desc').limit(1000);
  // No índices compuestos para el MVP; el filtrado final se aplica en servidor antes de enviar.
  const appts=rows(await q.get()).filter(a=>member.role!=='barber'||a.barberId===member.barberId);
  const result={tenant:member.role==='barber'?{...publicTenant(tenant),plan:tenant.plan}:tenant,member,appointments:appts,truncated:appts.length>=1000};
  if(member.role==='owner')result.members=rows(await ref.collection('members').limit(100).get());
  return result;
 }
 if(action==='invite'){
  const {ref,tenant}=await membership(db,slug,user,['owner']);tenantLive(tenant);
  if(tenant.plan==='essential')fail(403,'Las invitaciones están disponibles a partir de Professional.');
  const email=cleanText(p.email,160).toLowerCase(),role=p.role;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!['manager','barber'].includes(role))fail(400,'Correo o rol inválidos.');
  if(role==='barber'&&!tenant.barbers.some(b=>b.id===p.barberId&&b.active))fail(400,'Selecciona un profesional.');
  const token=randomBytes(24).toString('hex'),iref=db.collection('invites').doc(hash(token));
  await db.runTransaction(async tx=>{const {tenant:t}=await membership(db,slug,user,['owner'],tx);tenantLive(t);if(t.plan==='essential')fail(403,'Plan no habilitado.');const active=await tx.get(ref.collection('members').where('active','==',true));if(active.size>=limits(t).barbers+3)fail(409,'Límite de cuentas del plan.');tx.set(iref,{slug,email,role,barberId:role==='barber'?p.barberId:null,expiresAt:Date.now()+7*864e5,used:false});audit(tx,ref,user.uid,'member.invited',{role});});
  return {token};
 }
 if(action==='planRequest'){
  const {ref}=await membership(db,slug,user,['owner']);const plan=validPlan(p.plan);
  await db.runTransaction(async tx=>{await membership(db,slug,user,['owner'],tx);tx.update(ref,{planRequest:{plan,at:Date.now()}});audit(tx,ref,user.uid,'plan.requested',{plan});});return {ok:true};
 }
 return db.runTransaction(async tx=>{
  const {ref,tenant:t,member}=await membership(db,slug,user,action==='appointmentStatus'?null:['owner','manager'],tx);tenantLive(t);
  if(action==='appointmentStatus'){
   if(!idOk(p.id))fail(400,'Cita inválida.');const ar=ref.collection('appointments').doc(p.id),as=await tx.get(ar);if(!as.exists)fail(404,'Cita no encontrada.');const a=as.data();
   if(member.role==='barber'&&a.barberId!==member.barberId)fail(403,'No tienes acceso a esta cita.');
   if(!transitionAllowed(a.status,p.status))fail(409,'Transición de estado inválida.');
   if(p.status==='completed'&&a.date>today())fail(409,'No puedes completar una cita futura.');
   const lr=ref.collection('locks').doc(lockId(a.barberId,a.date)),ls=await tx.get(lr);const items=(ls.data()?.items||[]).map(x=>x.id===p.id?{...x,status:p.status}:x).filter(x=>!['rejected','cancelled'].includes(x.status));
   tx.update(ar,{status:p.status,updatedAt:Date.now()});tx.set(lr,{items,date:a.date,barberId:a.barberId});audit(tx,ref,user.uid,'appointment.'+p.status,{appointmentId:p.id});return {ok:true};
  }
  if(action==='memberRevoke'){
   if(member.role!=='owner'||!idOk(p.uid)||p.uid===user.uid)fail(403,'No puedes retirar este acceso.');
   const mref=ref.collection('members').doc(p.uid),ms=await tx.get(mref);if(!ms.exists||ms.data().role==='owner')fail(403,'No puedes retirar al titular.');tx.update(mref,{active:false});tx.delete(db.collection('users').doc(p.uid).collection('workspaces').doc(slug));audit(tx,ref,user.uid,'member.revoked');return {ok:true};
  }
  if(action==='branding'){
   if(!cleanText(p.name,70))fail(400,'Nombre requerido.');tx.update(ref,{name:cleanText(p.name,70),branding:cleanBrand(p.branding||{},t.branding)});audit(tx,ref,user.uid,'branding.updated');return {ok:true};
  }
  if(action==='schedule'){
   const next=cleanSchedule(p);tx.update(ref,{schedule:next});audit(tx,ref,user.uid,'schedule.updated');return {ok:true};
  }
  if(action==='service'){
   const v=cleanService(p),list=arrayUpsert(t.services,v);if(list.length>60)fail(409,'Límite de 60 servicios.');tx.update(ref,{services:list});audit(tx,ref,user.uid,'service.updated',{id:v.id});return {id:v.id};
  }
  if(action==='barber'){
   const v=cleanBarber(p,t),list=arrayUpsert(t.barbers,v);if(list.filter(x=>x.active).length>limits(t).barbers||list.length>80)fail(409,'Límite de profesionales de tu plan.');tx.update(ref,{barbers:list});audit(tx,ref,user.uid,'barber.updated',{id:v.id});return {id:v.id};
  }
  if(action==='branch'){
   const v=cleanBranch(p),list=arrayUpsert(t.branches,v);if(list.filter(x=>x.active).length>limits(t).branches||list.length>20)fail(409,'Límite de sucursales de tu plan.');
   if(!v.active&&t.barbers.some(b=>b.active&&b.branchId===v.id))fail(409,'Reasigna o desactiva sus profesionales primero.');
   tx.update(ref,{branches:list});audit(tx,ref,user.uid,'branch.updated',{id:v.id});return {id:v.id};
  }
  fail(404,'Acción desconocida.');
 });
}
async function platformAction(db,user,action,p){
 await requirePlatform(db,user.uid);
 if(action==='platformList'){
  const snap=await db.collection('tenants').orderBy('createdAt','desc').limit(500).get();
  return {tenants:rows(snap).map(t=>({slug:t.slug,name:t.name,ownerEmail:t.ownerEmail,plan:t.plan,status:t.status,trialEnd:t.trialEnd,createdAt:t.createdAt,planRequest:t.planRequest,barbers:t.barbers?.filter(b=>b.active).length||0,branches:t.branches?.filter(b=>b.active).length||0})),truncated:snap.size===500};
 }
 if(action==='platformUpdate'){
  const slug=checkSlug(p.slug),plan=validPlan(p.plan),status=p.status;if(!['trial','active','suspended','past_due'].includes(status))fail(400,'Estado inválido.');
  return db.runTransaction(async tx=>{const admin=await tx.get(db.collection('platformAdmins').doc(user.uid));if(admin.data()?.active!==true)fail(403,'Acceso denegado.');const ref=tenantRef(db,slug),d=await tx.get(ref);if(!d.exists)fail(404,'Barbería no encontrada.');
   const t=d.data();if(t.barbers.filter(x=>x.active).length>PLANS[plan].barbers||t.branches.filter(x=>x.active).length>PLANS[plan].branches)fail(409,'El negocio supera los límites del plan seleccionado.');
   const update={plan,status,planRequest:null,subscriptionUpdatedAt:Date.now(),billingMethod:'manual'};
   if(status==='trial'&&p.extendTrial===true)update.trialEnd=Date.now()+14*864e5;
   tx.update(ref,update);audit(tx,ref,user.uid,'platform.subscription',{plan,status});return {ok:true};});
 }
 fail(404,'Acción desconocida.');
}
const READ=new Set(['config','shop','slots','workspaces','dashboard','platformList']);
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store, max-age=0');res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');
 try{
  const action=String(req.query?.action||'');if(READ.has(action)?req.method!=='GET':req.method!=='POST')fail(405,'Método no permitido.');
  if(action==='config'){const any=Object.keys(env).some(k=>k.startsWith('FERRO_FIREBASE_')&&env[k]);return res.status(200).json({mode:configured()?'live':any?'incomplete':'demo',firebase:configured()?{apiKey:env.FERRO_FIREBASE_API_KEY,authDomain:env.FERRO_FIREBASE_AUTH_DOMAIN,projectId:env.FERRO_FIREBASE_PROJECT_ID,appId:env.FERRO_FIREBASE_APP_ID}:null,appCheckSiteKey:configured()?env.FERRO_APP_CHECK_SITE_KEY||null:null});}
  if(!configured())fail(503,'Firebase todavía no está configurado.');
  const s=await sdk(),p=READ.has(action)?req.query:getBody(req,action),slug=p.slug;
  let result;
  if(['shop','slots','book'].includes(action))result=await publicAction(req,s,action,slug,p);
  else {const user=await identity(req,s);if(action==='workspaces')result=await workspaces(s.db,user);else if(action==='upload')result=await uploadImage(s,user,slug,p);else if(action==='create')result=await createTenant(s.db,user,p);else if(action==='acceptInvite')result=await acceptInvite(s.db,user,p);else if(action.startsWith('platform'))result=await platformAction(s.db,user,action,p);else result=await tenantActions(s.db,user,action,slug,p);}
  return res.status(200).json(result);
 }catch(e){if(!(e instanceof ApiError))console.error('FERRO API:',e?.code||e?.name||'error');if(e?.code==='ERR_REQUIRE_ESM'){const modulePath=String(e.message||'').match(/require\(\) of ES Module ([^\s]+) from ([^\s]+)/);if(modulePath)console.error('FERRO SDK module resolution:',modulePath[1],modulePath[2]);}return res.status(e instanceof ApiError?e.status:500).json({error:e instanceof ApiError?e.message:'No se pudo completar la solicitud. Inténtalo de nuevo.'});}
}

