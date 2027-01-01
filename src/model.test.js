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

test('pilot dataset spans seven districts with multi-retailer carcass and cut genealogy',()=>{
 const s=M.seed();
 assert.equal(s.records.length,35);
 assert.equal(new Set(s.records.map(x=>x.district)).size,7);
 assert.ok(s.records.every(M.auditOK));
 const r=s.records.find(x=>x.id==='MT-2001');
 assert.equal(M.products(r).filter(p=>p.type==='Carcass').length,2);
 assert.equal(M.products(r).filter(p=>p.type==='Cut').length,4);
 assert.equal(M.destinations(r).length,2);
 const lookup=M.resolveLabel(s,'CUT2001-1-1');
 assert.equal(lookup.record.id,'MT-2001');
 assert.equal(lookup.parent.code,'C2001-1');
 assert.ok(lookup.product.sold>0);
 assert.equal(M.status(M.resolveLabel(s,'CUT2009-1-1').record),'Flagged');
});
test('mass balance, unique labels, destination matching, partial retail sale and propagated recall',()=>{
 let s=M.seed(),subject='MT-2002'; // movement stage: cannot create carcass
 const base=M.commit(s,{subject,type:'carcass_created',role:'Abattoir operator',data:{code:'BAD',weight:1}});assert.match(base.error,/post-mortem/);
 subject='MT-2001'; // two existing carcasses at full batch allocation
 let v=M.commit(s,{subject,type:'carcass_created',role:'Abattoir operator',data:{code:'EXTRA',weight:1}});assert.match(v.error,/count|weight/);
 v=M.commit(s,{subject,type:'cut_created',role:'Abattoir operator',data:{code:'TOOHEAVY',parent:'C2001-1',cut:'Test',weight:999}});assert.match(v.error,/exceed/);
 v=M.commit(s,{subject,type:'cut_created',role:'Abattoir operator',data:{code:'CUT2001-1-1',parent:'C2001-1',cut:'Duplicate',weight:1}});assert.match(v.error,/already exists/);
 s=apply(s,subject,'cut_created','Abattoir operator',{code:'CUT-EXTRA-TEST',parent:'C2001-1',cut:'Reserve cut',weight:15}).state;
 s=apply(s,subject,'cut_dispatched','Abattoir operator',{code:'CUT-EXTRA-TEST',retailer:'Fictional Test Retailer C',dispatch:'DSP-C',temperature:4}).state;
 v=M.commit(s,{subject,type:'cut_received',role:'Butcher / retailer',data:{code:'CUT-EXTRA-TEST',retailer:'Wrong retailer'}});assert.match(v.error,/match/);
 s=apply(s,subject,'cut_received','Butcher / retailer',{code:'CUT-EXTRA-TEST',retailer:'Fictional Test Retailer C'}).state;
 s=apply(s,subject,'cut_sold','Butcher / retailer',{code:'CUT-EXTRA-TEST',weight:5,price:50000}).state;
 v=M.commit(s,{subject,type:'cut_sold',role:'Butcher / retailer',data:{code:'CUT-EXTRA-TEST',weight:11,price:110000}});assert.match(v.error,/available/);
 s=apply(s,subject,'flagged','Meat inspector',{note:'Fictional safety incident'}).state;
 s=apply(s,subject,'recalled','Regulator',{note:'Demo recall'}).state;
 const r=M.checkLabel(s,'CUT-EXTRA-TEST');
 assert.equal(M.destinations(r).length,3);
 assert.ok(M.products(r).every(p=>M.productStatus(r,p)==='Recalled'));
 v=M.commit(s,{subject,type:'cut_sold',role:'Butcher / retailer',data:{code:'CUT-EXTRA-TEST',weight:1,price:10000}});assert.match(v.error,/blocked/);
 assert.ok(M.auditOK(r));
});
