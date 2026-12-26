import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/ferro.js';
async function call(method,action,body={}){let result={};const res={setHeader(){},status(n){result.status=n;return this},json(j){result.data=j;return this}};await handler({method,query:{action},body,headers:{}},res);return result}
test('configuración sin Firebase activa demo, no expone credenciales',async()=>{const r=await call('GET','config');assert.equal(r.status,200);assert.equal(r.data.mode,'demo');assert.equal(r.data.firebase,null)});
test('API comercial falla cerrada si Firebase no está conectado',async()=>{const r=await call('GET','dashboard');assert.equal(r.status,503);assert.equal((await call('POST','book',{})).status,503)});
test('rechaza métodos HTTP incorrectos',async()=>{assert.equal((await call('POST','config')).status,405);assert.equal((await call('GET','platformUpdate')).status,405)});

test('Firebase Admin inicializa y deniega acceso sin identidad con configuración completa',async()=>{
 const {generateKeyPairSync}=await import('node:crypto');
 const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
 const vars={FERRO_FIREBASE_PROJECT_ID:'ferro-test',FERRO_FIREBASE_API_KEY:'fake-key',FERRO_FIREBASE_AUTH_DOMAIN:'example.invalid',FERRO_FIREBASE_APP_ID:'fake-id',FERRO_FIREBASE_CLIENT_EMAIL:'test@ferro-test.iam.gserviceaccount.com',FERRO_FIREBASE_PRIVATE_KEY:privateKey.export({type:'pkcs8',format:'pem'})};
 const old=Object.fromEntries(Object.keys(vars).map(k=>[k,process.env[k]]));
 try{
  Object.assign(process.env,vars);
  const config=await call('GET','config');
  assert.equal(config.data.mode,'live');
  assert.equal(config.data.firebase.privateKey,undefined);
  assert.equal(config.data.firebase.clientEmail,undefined);
  assert.equal((await call('GET','workspaces')).status,401);
  assert.equal((await call('GET','platformList')).status,401);
  assert.equal((await call('POST','upload',{slug:'prueba',mime:'image/png',content:'AAAA'})).status,401);
 }finally{for(const [k,v] of Object.entries(old)){if(v===undefined)delete process.env[k];else process.env[k]=v}}
});

test('espacios privados: solo membresías verificadas y roles autorizados',async()=>{
 const {workspaces,membership}=await import('../api/ferro.js');
 const records={
  'tenants/propia':{name:'Propia',plan:'professional',status:'active'},
  'tenants/competencia':{name:'Competencia privada',plan:'professional',status:'active'},
  'tenants/retirada':{name:'Retirada',plan:'professional',status:'active'},
  'tenants/limitada':{name:'Limitada',plan:'essential',status:'active'},
  'tenants/propia/members/u1':{active:true,role:'owner'},
  'tenants/competencia/members/u2':{active:true,role:'owner'},
  'tenants/retirada/members/u1':{active:false,role:'manager'},
  'tenants/limitada/members/u1':{active:true,role:'barber'}
 };
 function ref(path){return {collection:c=>ref(path+'/'+c),doc:d=>ref(path+'/'+d),get:async()=>({exists:!!records[path],data:()=>records[path]}),limit:()=>({get:async()=>({docs:['propia','competencia','retirada','limitada'].map(id=>({id}))})})}}
 const db={collection:c=>ref(c)},user={uid:'u1',email:'one@example.invalid',name:'One'};
 const result=await workspaces(db,user);assert.deepEqual(result.workspaces.map(w=>w.slug),['propia']);assert.equal(result.platform,false);
 await assert.rejects(membership(db,'competencia',user),/No tienes acceso/);
 await assert.rejects(membership(db,'retirada',user),/No tienes acceso/);
 await assert.rejects(membership(db,'limitada',user),/Tu rol no permite/);
 assert.equal((await membership(db,'propia',user,['owner','manager'])).member.role,'owner');
 await assert.rejects(membership(db,'propia',user,['barber']),/Tu rol no permite/);
});
test('carga de archivos: acepta raster válido y rechaza HTML, tipos activos y excedentes',async()=>{
 const {decodeUpload}=await import('../api/ferro.js');
 const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO9ZMm8AAAAASUVORK5CYII=';
 assert.equal(decodeUpload({mime:'image/png',content:png}).ext,'png');
 assert.throws(()=>decodeUpload({mime:'image/svg+xml',content:png}),/Formato/);
 assert.throws(()=>decodeUpload({mime:'image/webp',content:png}),/contenido/);
 assert.throws(()=>decodeUpload({mime:'image/png',content:Buffer.from('<html><script>not an image</script>').toString('base64')}),/contenido/);
 assert.throws(()=>decodeUpload({mime:'image/png',content:Buffer.alloc(701000).toString('base64')}),/700 KB/);
 assert.throws(()=>decodeUpload({mime:'image/png',content:'%%%='}),/Formato/);
});
