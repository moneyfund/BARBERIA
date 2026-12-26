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
 }finally{for(const [k,v] of Object.entries(old)){if(v===undefined)delete process.env[k];else process.env[k]=v}}
});
