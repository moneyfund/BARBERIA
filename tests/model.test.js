import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTenant,publicTenant,getSlots,validateBooking,transitionAllowed,today,shiftDate,usable,limits,metrics,PLANS,validDate,isSlug} from '../saas/model.js';
const fixed=new Date('2026-12-21T14:00:00Z');
const date='2026-12-22';
const tenant=()=>{const t=makeTenant({slug:'ferro',name:'FERRO',ownerUid:'private',ownerEmail:'private@example.invalid',now:fixed.getTime()});t.status='active';return t};
const payload={date,serviceId:'signature',barberId:'barber-1',time:'09:00',name:'Cliente ficticio',phone:'0000 0000'};
test('tenant público no divulga titular ni información de administración',()=>{const p=publicTenant(tenant());assert.equal(p.ownerUid,undefined);assert.equal(p.ownerEmail,undefined);assert.equal(p.planRequest,undefined);assert.equal(p.name,'FERRO')});
test('reserva válida, precio y duración se derivan del servicio',()=>{const a=validateBooking(tenant(),{...payload,price:1,duration:1},[],fixed);assert.equal(a.price,250);assert.equal(a.duration,45);assert.equal(a.status,'pending')});
test('solapamientos con reserva pendiente o confirmada bloquean intervalos contiguos',()=>{const t=tenant(),lock=[{id:'x',time:'09:00',duration:45,status:'pending'}];const slots=getSlots(t,payload,lock,fixed);assert(!slots.includes('09:00'));assert(!slots.includes('09:30'));assert(slots.includes('09:45'));assert.throws(()=>validateBooking(t,payload,lock,fixed),/horario/)});
test('rechazo o cancelación libera el espacio y completada lo conserva',()=>{const t=tenant();for(const status of ['rejected','cancelled'])assert(getSlots(t,payload,[{time:'09:00',duration:45,status}],fixed).includes('09:00'));assert(!getSlots(t,payload,[{time:'09:00',duration:45,status:'completed'}],fixed).includes('09:00'))});
test('disponibilidad depende de profesional y sucursal activa',()=>{const t=tenant();t.barbers.push({id:'2',name:'Otro',active:true,branchId:'main'});assert(getSlots(t,{...payload,barberId:'2'},[],fixed).includes('09:00'));t.branches[0].active=false;assert.equal(getSlots(t,payload,[],fixed).length,0)});
test('suscripciones suspendidas y pruebas vencidas no reciben citas',()=>{const t=tenant();t.status='suspended';assert.equal(getSlots(t,payload,[],fixed).length,0);t.status='trial';t.trialEnd=fixed.getTime()-1000;assert.equal(usable(t,fixed.getTime()),false);assert.equal(getSlots(t,payload,[],fixed).length,0)});
test('día cerrado, fecha fuera de rango y hora pasada',()=>{const t=tenant();assert.equal(getSlots(t,{...payload,date:'2026-12-27'},[],fixed).length,0);assert.equal(getSlots(t,{...payload,date:'2026-12-20'},[],fixed).length,0);assert(!getSlots(t,{...payload,date:today(fixed)},[],new Date('2026-12-21T18:00:00Z')).includes('09:00'));assert(!validDate('2026-02-30'))});
test('estado y límites de planes',()=>{const t=tenant();assert(transitionAllowed('pending','approved'));assert(!transitionAllowed('rejected','approved'));assert(!transitionAllowed('pending','completed'));t.plan='essential';assert.equal(limits(t).barbers,1);assert.equal(PLANS.elite.branches,5);assert(!isSlug('admin'))});
test('ingresos excluyen reservas pendientes y confirmadas',()=>{const a=validateBooking(tenant(),payload,[],fixed);assert.equal(metrics([a,{...a,status:'approved'},{...a,status:'completed'}],date).revenue,250)});

test('personalización y ubicaciones se conservan sin afectar marcas antiguas',async()=>{
 const {brandDesign,placeLabel,departmentOf,DEPARTMENTS,makeTenant,safeImage}=await import('../saas/model.js');
 assert.equal(DEPARTMENTS.length,17);assert.equal(departmentOf('Matagalpa, Nicaragua'),'Matagalpa');
 assert.equal(placeLabel('Matagalpa','Matagalpa, Nicaragua'),'Matagalpa');
 assert.equal(placeLabel('Jinotega','Costado del parque'),'Costado del parque · Jinotega');
 const tenant=makeTenant({slug:'prueba',name:'Prueba',department:'Estelí'});
 assert.equal(tenant.branding.department,'Estelí');assert.equal(tenant.branches[0].department,'Estelí');
 assert.deepEqual({font:brandDesign({font:'not-a-font'}).font,layout:brandDesign({layout:'center'}).layout}, {font:'editorial',layout:'center'});
 assert.equal(brandDesign({gallery:false,water:false}).gallery,false);assert.equal(brandDesign({gallery:false,water:false}).water,false);
 assert.equal(safeImage('javascript:alert(1)'),'');assert.equal(safeImage('data:image/png;base64,AAAA'),'');
});
