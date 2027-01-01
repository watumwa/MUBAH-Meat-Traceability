import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from './model.js';
function apply(s,subject,type,role,data,eventId){const result=M.commit(s,{subject,type,role,data,eventId});assert.equal(result.error,undefined,result.error);return result}
test('all 13 demonstration roles present and seeded ledger integrity',()=>{assert.equal(M.roles.length,13);assert.ok(M.seed().records.every(M.auditOK));assert.equal(M.districts.length,7)});
test('complete farm-to-retail chain with agreed sale, verification and recall',()=>{
 let s=M.seed();let x=apply(s,null,'registered','Field agent',{farmer:'Fictional Farm',district:'Wakiso',species:'Goat',quantity:2,consent:'1234'});s=x.state;const subject=x.subject;
 const rows=[
 ['tagged','Field agent',{tag:'TEST-TAG-01'}],
 ['health_certified','Veterinarian',{certificate:'HC-T1',inspector:'Demo Vet',location:'Wakiso',evidence:'Demo evidence'}],
 ['offered_for_sale','Farmer',{price:500000,pin:'1234'}],
 ['sale_agreed','Livestock trader',{buyer:'Demo buyer',price:500000,farmerPIN:'1234',buyerPIN:'1234'}],
 ['moved','Transporter',{permit:'MP-T1',vehicle:'TEST-001',destination:'Demo abattoir'}],
 ['received','Abattoir operator',{intake:'IN-T1',abattoir:'Demo abattoir',quantity:2,condition:'Accepted'}],
 ['inspected_ante','Meat inspector',{inspector:'Demo inspector',finding:'Pass'}],
 ['slaughtered_halal','Halal slaughterer / certifier',{slaughterer:'Demo slaughterer',certifier:'Demo certifier',certificate:'HAL-T1'}],
 ['inspected_post','Meat inspector',{inspector:'Demo inspector',finding:'Pass'}],
 ['labelled','Abattoir operator',{weight:80,label:'LTEST01'}],
 ['dispatched','Abattoir operator',{retailer:'Demo retailer',dispatch:'DSP-T1',temperature:4}],
 ['received_retail','Butcher / retailer',{label:'LTEST01',retailer:'Demo retailer'}],
 ['retail_sold','Butcher / retailer',{weight:10,price:100000}]
 ];
 for(const [type,role,data] of rows)s=apply(s,subject,type,role,data).state;
 let r=M.checkLabel(s,'ltest01');assert.equal(r.id,subject);assert.ok(M.find(r,'payment_released'));assert.equal(M.current(r),'retail_sold');assert.ok(M.auditOK(r));
 s=apply(s,subject,'flagged','Meat inspector',{note:'Demo issue'}).state;
 s=apply(s,subject,'recalled','Regulator',{note:'Recall drill'}).state;
 assert.equal(M.status(M.checkLabel(s,'LTEST01')),'Recalled');assert.ok(M.auditOK(M.checkLabel(s,'LTEST01')));
});
test('preconditions reject unauthorized, premature label, quantity mismatch, duplicate and withdrawal',()=>{
 let s=M.seed();let x=M.commit(s,{subject:'MT-1006',type:'labelled',role:'Abattoir operator',data:{label:'LNEW',weight:20}});assert.ok(x.error);assert.equal(x.state.rejections.length,1);
 x=M.commit(s,{subject:'MT-1004',type:'sale_agreed',role:'Consumer',data:{}});assert.match(x.error,/role/);
 x=M.commit(s,{subject:'MT-1005',type:'offered_for_sale',role:'Farmer',data:{price:10,pin:'1234'}});assert.match(x.error,/withdrawal/);
 x=M.commit(s,{subject:'MT-1006',type:'sick_reported',role:'Farmer',data:{note:'Test'},eventId:'retry'});assert.ok(!x.error);let y=M.commit(x.state,{subject:'MT-1006',type:'sick_reported',role:'Farmer',data:{note:'Test'},eventId:'retry'});assert.ok(y.duplicate);assert.equal(x.state,y.state);
 x=M.commit(s,{subject:'MT-1007',type:'received_retail',role:'Butcher / retailer',data:{label:'L88219',retailer:'Ntinda Demo Butchery'}});assert.match(x.error,/flagged/);
});
