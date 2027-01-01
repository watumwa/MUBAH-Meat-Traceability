export const districts=['Kampala','Wakiso','Mukono','Buikwe','Mpigi','Kayunga','Luwero'];
export const roles=['Association administrator','Field agent','Farmer','Agrodealer','Veterinarian','Livestock trader','Transporter','Abattoir operator','Meat inspector','Halal slaughterer / certifier','Butcher / retailer','Regulator','Consumer'];
export const stages=['registered','tagged','health_certified','offered_for_sale','sale_agreed','moved','received','inspected_ante','slaughtered_halal','inspected_post','labelled','dispatched','received_retail','retail_sold'];
export const names={registered:'Registered',tagged:'Tagged',health_certified:'Health cleared',offered_for_sale:'Offered for sale',sale_agreed:'Sale agreed',moved:'In transit',received:'Abattoir received',inspected_ante:'Ante-mortem passed',slaughtered_halal:'Halal slaughter',inspected_post:'Post-mortem passed',labelled:'Labelled',dispatched:'Dispatched',received_retail:'Retail received',retail_sold:'Retail sold',sick_reported:'Sickness reported',treated:'Treatment recorded',flagged:'Flagged',recalled:'Recalled',corrected:'Correction',temperature_logged:'Temperature logged',payment_released:'Payment released',carcass_created:'Carcass registered',cut_created:'Cut created',cut_dispatched:'Cut dispatched',cut_received:'Cut received',cut_sold:'Cut sold'};
export const who={registered:['Field agent'],tagged:['Field agent'],sick_reported:['Farmer','Field agent'],treated:['Veterinarian','Agrodealer'],health_certified:['Veterinarian'],offered_for_sale:['Farmer','Field agent'],sale_agreed:['Farmer','Livestock trader'],moved:['Transporter'],received:['Abattoir operator'],inspected_ante:['Meat inspector'],slaughtered_halal:['Halal slaughterer / certifier'],inspected_post:['Meat inspector'],labelled:['Abattoir operator'],dispatched:['Abattoir operator'],received_retail:['Butcher / retailer'],retail_sold:['Butcher / retailer'],flagged:['Meat inspector','Regulator'],recalled:['Regulator'],corrected:['Association administrator','Regulator'],temperature_logged:['Transporter','Abattoir operator','Butcher / retailer'],payment_released:['Abattoir operator'],carcass_created:['Abattoir operator'],cut_created:['Abattoir operator'],cut_dispatched:['Abattoir operator'],cut_received:['Butcher / retailer'],cut_sold:['Butcher / retailer']};
export const stepFields={
 registered:[['farmer','Farmer / keeper'],['district','Origin district','district'],['species','Species','species'],['quantity','Number of animals','number'],['consent','Farmer consent PIN (demo: 1234)','pin']],
 tagged:[['tag','Ear tag / batch ID'],['ulits','U-LITS reference (optional)']],
 sick_reported:[['note','Symptoms']],
 treated:[['treatment','Treatment / feed or medicine'],['withdrawal','Withdrawal end date','date']],
 health_certified:[['certificate','Health certificate reference'],['inspector','Vet name'],['location','Inspection location'],['evidence','Evidence reference (simulated)']],
 offered_for_sale:[['price','Asking price (UGX)','number'],['pin','Farmer PIN (1234)','pin']],
 sale_agreed:[['buyer','Buyer / trader'],['price','Agreed price (UGX)','number'],['farmerPIN','Farmer PIN (1234)','pin'],['buyerPIN','Buyer PIN (1234)','pin']],
 moved:[['permit','Movement permit number'],['vehicle','Vehicle registration'],['destination','Destination']],
 received:[['intake','Intake reference'],['abattoir','Abattoir'],['quantity','Animals received','number'],['condition','Intake condition']],
 inspected_ante:[['inspector','Meat inspector'],['finding','Inspection finding','finding']],
 slaughtered_halal:[['slaughterer','Approved slaughterer'],['certifier','Halal certifier'],['certificate','Halal certificate reference']],
 inspected_post:[['inspector','Meat inspector'],['finding','Inspection finding','finding']],
 labelled:[['weight','Carcass weight (kg)','number'],['label','Short label code']],
 dispatched:[['retailer','Receiving butchery'],['dispatch','Dispatch reference'],['temperature','Temperature °C','number']],
 received_retail:[['label','Label code'],['retailer','Butchery name']],
 retail_sold:[['weight','Weight sold (kg)','number'],['price','Sale price (UGX)','number']],
 flagged:[['note','Reason for flag']],
 recalled:[['note','Recall reason']],
 corrected:[['note','Correction / reason (original events retained)']],
 temperature_logged:[['temperature','Temperature °C','number'],['location','Location']],
 payment_released:[['reference','Settlement reference']],
 carcass_created:[['code','Carcass short code'],['weight','Carcass weight (kg)','number']],
 cut_created:[['parent','Parent carcass code'],['code','Cut short code'],['cut','Cut name / type'],['weight','Cut weight (kg)','number']],
 cut_dispatched:[['code','Cut short code'],['retailer','Receiving butchery'],['dispatch','Dispatch reference'],['temperature','Temperature °C','number']],
 cut_received:[['code','Cut short code'],['retailer','Butchery name']],
 cut_sold:[['code','Cut short code'],['weight','Weight sold (kg)','number'],['price','Sale price (UGX)','number']]
};
export function id(){return 'EV-'+Math.random().toString(36).slice(2,10).toUpperCase()}
function fingerprint(value){let h=2166136261;for(const c of value){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
export function makeEvent(record,type,role,data={},channel='Web',eventId=id(),time=new Date().toISOString()){
 const previous=record?.events.at(-1)?.hash||'GENESIS';const e={id:eventId,type,role,channel,time,deviceTime:time,subject:record?.id||data.id,data,previous};
 return {...e,hash:fingerprint(JSON.stringify(e)),signature:'DEMO-'+fingerprint(eventId+role)}
}
export function current(r){return r.events.filter(e=>stages.includes(e.type)).at(-1)?.type||'registered'}
export const find=(r,t)=>r.events.filter(e=>e.type===t).at(-1)
export function isFlagged(r){return !!find(r,'flagged')||!!find(r,'recalled')}
export function status(r){return find(r,'recalled')?'Recalled':isFlagged(r)?'Flagged':withdrawalActive(r)?'Withdrawal hold':names[current(r)]}
export function withdrawalActive(r,now=new Date()){const t=find(r,'treated')?.data.withdrawal;return !!t&&new Date(t+'T23:59:59')>now}
export function validate(r,type,role,data){
 if(!(who[type]||[]).includes(role)) return 'This role is not permitted to record that event.';
 if(type==='registered'){if(data.consent!=='1234')return 'Farmer consent PIN is required (demo PIN: 1234).';if(!data.farmer||!data.district||!data.species||!(+data.quantity>0))return 'Enter the farmer, district, species and number of animals.';return ''}
 if(!r)return 'Choose a registered animal or batch.';
 if(isFlagged(r)&&!['recalled','corrected','flagged'].includes(type))return 'This batch is flagged or recalled. Further movement is blocked.';
 if(genealogyTypes.includes(type))return validateGenealogy(r,type,data);
 if(type==='flagged'&&find(r,'flagged'))return 'This batch is already flagged.';
 if(type==='recalled'&&!find(r,'flagged'))return 'The batch must be flagged first.';
 if(type==='recalled'&&find(r,'recalled'))return 'This batch is already recalled.';
 if(['sick_reported','treated','flagged','recalled','corrected','temperature_logged','payment_released'].includes(type)){
  if(type==='payment_released'&&(!find(r,'received')||!find(r,'sale_agreed')))return 'Abattoir acceptance is required before payment release.';
  if(type==='payment_released'&&find(r,'payment_released'))return 'Payment was already released.';
  return ''
 }
 if(['offered_for_sale','sale_agreed','moved'].includes(type)&&withdrawalActive(r))return 'Sale or movement blocked: treatment withdrawal period has not ended.';
 if(['offered_for_sale','sale_agreed','moved'].includes(type)&&find(r,'sick_reported')&&(!find(r,'health_certified')||find(r,'sick_reported').time>find(r,'health_certified').time))return 'Fresh veterinary clearance is required after a sickness report.';
 const index=stages.indexOf(type),actual=stages.indexOf(current(r));
 if(index!==actual+1)return 'Required previous step: '+(names[stages[index-1]]||'registration')+'. Current step: '+names[current(r)]+'.';
 if(type==='offered_for_sale'&&data.pin!=='1234')return 'Farmer PIN is required (demo: 1234).';
 if(type==='sale_agreed'&&(data.farmerPIN!=='1234'||data.buyerPIN!=='1234'))return 'Both parties must confirm using their PIN (demo: 1234).';
 if(type==='received'&&Number(data.quantity)!==Number(r.quantity))return 'Intake quantity does not match registered batch. Flag for review.';
 if(['inspected_ante','inspected_post'].includes(type)&&data.finding!=='Pass')return 'Inspection did not pass. Flag the batch; slaughter/label printing is blocked.';
 if(type==='received_retail'&&(data.label||'').toUpperCase()!==(find(r,'labelled')?.data.label||'').toUpperCase())return 'The label does not match this batch.';
 if(type==='received_retail'&&data.retailer!==find(r,'dispatched')?.data.retailer)return 'Retailer does not match dispatch destination.';
 return ''
}
export function commit(state,{subject,type,role,data,channel='Web',eventId=id()}){
 if(state.records.some(r=>r.events.some(e=>e.id===eventId)))return {state,duplicate:true};
 if(type==='registered'){const err=validate(null,type,role,data);if(err)return reject(state,subject,type,role,err);const rid='MT-'+String(state.seq).padStart(4,'0');const clean={...data,id:rid};delete clean.consent;const r={id:rid,farmer:clean.farmer,district:clean.district,species:clean.species,quantity:+clean.quantity,events:[]};r.events=[makeEvent(r,type,role,clean,channel,eventId)];return {state:{...state,seq:state.seq+1,records:[r,...state.records]},subject:rid}}
 const r=state.records.find(x=>x.id===subject);
 const err=validate(r,type,role,data);
 if(err)return reject(state,subject,type,role,err);
 const required=stepFields[type]||[];
 for(const [field,label,kind] of required){if(field==='ulits')continue;if(data[field]===undefined||String(data[field]).trim()==='')return reject(state,subject,type,role,'Required: '+label);if(kind==='number'&&!Number.isFinite(+data[field]))return reject(state,subject,type,role,'Enter a valid number for '+label)}
 if(type==='labelled'||['carcass_created','cut_created'].includes(type)){const code=String(type==='labelled'?data.label:data.code).trim().toUpperCase();if(state.records.some(x=>find(x,'labelled')?.data.label?.toUpperCase()===code||products(x).some(p=>p.code===code)))return reject(state,subject,type,role,'Label code already exists.');}
 const safe={...data};if(safe.code)safe.code=String(safe.code).trim().toUpperCase();if(safe.parent)safe.parent=String(safe.parent).trim().toUpperCase();delete safe.farmerPIN;delete safe.buyerPIN;delete safe.pin;
 const e=makeEvent(r,type,role,safe,channel,eventId);
 const events=[...r.events,e];
 if(type==='received'&&find(r,'sale_agreed')&&!find(r,'payment_released')){const temp={...r,events};events.push(makeEvent(temp,'payment_released','Abattoir operator',{reference:'DEMO-PAY-'+r.id,amount:find(r,'sale_agreed').data.price},'Simulated MoMo'))}
 return {state:{...state,records:state.records.map(x=>x.id===r.id?{...x,events}:x)},subject:r.id}
}
function reject(state,subject,type,role,error){return {state:{...state,rejections:[{id:id(),subject,type,role,error,time:new Date().toISOString()},...state.rejections]},error}}
export function seed(){
 const profiles=[
 ['MT-1001','Nansana Heritage Farm','Wakiso','Cattle',1,13,'L88213'],
 ['MT-1002','Kikandwa Farm','Mukono','Goat',4,10,'L88214'],
 ['MT-1003','Bombo Green Pastures','Luwero','Cattle',2,6,'L88215'],
 ['MT-1004','Buwama Smallholders','Mpigi','Goat',5,3,'L88216'],
 ['MT-1005','Katosi Poultry Group','Buikwe','Poultry',20,1,'L88217'],
 ['MT-1006','Kayunga Valley Farm','Kayunga','Cattle',1,0,'L88218'],
 ['MT-1007','Kampala Market Cooperative','Kampala','Sheep',3,12,'L88219']
 ];
 const records=profiles.map(([rid,farmer,district,species,quantity,until,label],i)=>{
 let r={id:rid,farmer,district,species,quantity,events:[]};
 const sample={registered:{farmer,district,species,quantity},tagged:{tag:'UG-'+(4001+i),ulits:'Pending mapping'},health_certified:{certificate:'HC-'+rid.slice(3),inspector:'Demo veterinary officer',location:district,evidence:'Sample inspection photo record'},offered_for_sale:{price:quantity*850000},sale_agreed:{buyer:'Demo livestock trading group',price:quantity*800000},moved:{permit:'MP-'+rid.slice(3),vehicle:'DEMO-01',destination:'Kampala pilot abattoir'},received:{intake:'IN-'+rid.slice(3),abattoir:'Kampala pilot abattoir',quantity,condition:'Accepted'},inspected_ante:{inspector:'Demo meat inspector',finding:'Pass'},slaughtered_halal:{slaughterer:'Demo approved slaughterer',certifier:'Demo halal authority',certificate:'HAL-'+rid.slice(3)},inspected_post:{inspector:'Demo meat inspector',finding:'Pass'},labelled:{label,weight:quantity*60},dispatched:{retailer:i===0?'Kisenyi Demo Butchery':'Ntinda Demo Butchery',dispatch:'DSP-'+rid.slice(3),temperature:3.2},received_retail:{label,retailer:i===0?'Kisenyi Demo Butchery':'Ntinda Demo Butchery'},retail_sold:{weight:20,price:400000}};
 stages.slice(0,until+1).forEach((type,n)=>{r.events.push(makeEvent(r,type,who[type][0],sample[type],n%3===0?'App':'Web','DEMO-'+rid+'-'+n,new Date(Date.now()-(25-n+i)*3600000).toISOString()))});
 if(i===4){r.events.push(makeEvent(r,'sick_reported','Farmer',{note:'Reduced feeding'},'USSD'));r.events.push(makeEvent(r,'treated','Veterinarian',{treatment:'Demo prescribed medication',withdrawal:new Date(Date.now()+5*86400000).toISOString().slice(0,10)},'App'))}
 if(i===6)r.events.push(makeEvent(r,'flagged','Meat inspector',{note:'Temperature excursion for review'},'App'));
 if(until>=6){r.events.push(makeEvent(r,'payment_released','Abattoir operator',{reference:'DEMO-PAY-'+rid,amount:quantity*800000},'Simulated MoMo'))}
 return r
 })
 return expandPilot({records,seq:1008,rejections:[],queue:[],parties:[{name:'Demo veterinary officer',role:'Veterinarian',district:'Wakiso',license:'DEMO-VET-01'},{name:'Demo halal authority',role:'Halal slaughterer / certifier',district:'Kampala',license:'DEMO-HAL-01'}],verificationCount:0})
}
export function checkLabel(state,code){return resolveLabel(state,code)?.record}
export function auditOK(r){return r.events.every((e,i)=>{const {hash,signature,...base}=e;return e.previous===(i?r.events[i-1].hash:'GENESIS')&&hash===fingerprint(JSON.stringify(base))})}
export function availableActions(r,role){return Object.keys(who).filter(t=>t!=='registered'&&who[t].includes(role)&&((stages.includes(t)&&stages.indexOf(t)===stages.indexOf(current(r))+1)||['sick_reported','treated','flagged','recalled','corrected','temperature_logged'].includes(t)))}

// Phase 2: one batch -> many separately labelled carcasses -> many independently routed cuts.
// All changes are appended to the same demo event chain, never written over prior events.
export const genealogyTypes=['carcass_created','cut_created','cut_dispatched','cut_received','cut_sold'];
const norm=x=>String(x||'').trim().toUpperCase();
export function products(r){
 const result=[];
 for(const e of r.events){
  const d=e.data,code=norm(d.code);
  if(e.type==='carcass_created') result.push({code,type:'Carcass',weight:+d.weight,created:e.time,events:[e]});
  if(e.type==='cut_created') result.push({code,type:'Cut',name:d.cut,parent:norm(d.parent),weight:+d.weight,created:e.time,events:[e],sold:0});
  if(['cut_dispatched','cut_received','cut_sold'].includes(e.type)){
   const p=result.find(x=>x.code===code);if(!p)continue;p.events.push(e);
   if(e.type==='cut_dispatched'){p.retailer=d.retailer;p.dispatch=d.dispatch;p.temperature=+d.temperature;p.dispatched=e.time}
   if(e.type==='cut_received')p.received=e.time;
   if(e.type==='cut_sold'){p.sold=(p.sold||0)+Number(d.weight);p.lastSale=e.time}
  }
 }
 return result
}
export function productStatus(r,p){
 if(isFlagged(r))return status(r);
 if(p.type==='Carcass')return 'Carcass labelled';
 if((p.sold||0)>=p.weight)return 'Sold';
 if(p.sold>0)return 'Partially sold';
 if(p.received)return 'Retail received';
 if(p.dispatched)return 'In distribution';
 return 'Cut labelled'
}
export function destinations(r){
 return [...new Set([find(r,'dispatched')?.data.retailer,...products(r).filter(p=>p.type==='Cut'&&p.dispatched).map(p=>p.retailer)].filter(Boolean))]
}
export function resolveLabel(state,code){
 const q=norm(code);if(!q)return null;
 for(const record of state.records){
  const list=products(record),product=list.find(p=>p.code===q);
  if(product)return {record,product,parent:product.parent?list.find(p=>p.code===product.parent):null};
  if(norm(find(record,'labelled')?.data.label)===q)return {record,product:null,parent:null};
 }
 return null
}
function validateGenealogy(r,type,d){
 if(!find(r,'labelled')||!find(r,'inspected_post')||!find(r,'slaughtered_halal'))return 'Carcass and cut labels require passed post-mortem and recorded halal slaughter.';
 const all=products(r),code=norm(d.code),p=all.find(x=>x.code===code);
 if(!code)return 'Enter a short label code.';
 if(type==='carcass_created'){
  if(!(Number(d.weight)>0))return 'Carcass weight must be positive.';
  const carcasses=all.filter(x=>x.type==='Carcass');if(carcasses.length>=r.quantity)return 'Carcass count exceeds the registered animals in this batch.';
  if(carcasses.reduce((a,b)=>a+b.weight,0)+Number(d.weight)>Number(find(r,'labelled').data.weight)+1e-8)return 'Carcass weight exceeds the recorded batch weight.';
  return ''
 }
 if(type==='cut_created'){
  const parent=all.find(x=>x.code===norm(d.parent)&&x.type==='Carcass');
  if(!parent)return 'Choose a valid parent carcass.';
  if(!(Number(d.weight)>0))return 'Cut weight must be positive.';
  if(all.filter(x=>x.type==='Cut'&&x.parent===parent.code).reduce((a,b)=>a+b.weight,0)+Number(d.weight)>parent.weight+1e-8)return 'Cut weights exceed the parent carcass weight.';
  return ''
 }
 if(!p||p.type!=='Cut')return 'Choose an existing cut.';
 if(type==='cut_dispatched'){
  if(p.dispatched)return 'Cut has already been dispatched.';
  if(!String(d.retailer||'').trim())return 'A receiving butchery is required.';
 }
 if(type==='cut_received'){
  if(!p.dispatched)return 'Record cut dispatch before retail receipt.';
  if(p.received)return 'This cut was already received.';
  if(d.retailer!==p.retailer)return 'Butchery must match the dispatched destination.';
 }
 if(type==='cut_sold'){
  if(!p.received)return 'Retail receipt is required before sale.';
  if(!(Number(d.weight)>0)||Number(d.weight)>p.weight-(p.sold||0)+1e-8)return 'Sale weight exceeds the available cut balance or is not positive.';
  if(!(Number(d.price)>=0))return 'Sale price cannot be negative.';
 }
 return ''
}

export function expandPilot(state){
 if(state.schemaVersion===3)return state;
 const records=[...state.records];
 const regions=['Kampala','Wakiso','Mukono','Buikwe','Mpigi','Kayunga','Luwero'];
 const prefix=['KLA','WAK','MUK','BUI','MPI','KAY','LUW'];
 const species=['Cattle','Goat','Sheep','Poultry'];
 const stageTargets=[10,5,3,1];
 for(let d=0;d<regions.length;d++){
  for(let j=0;j<4;j++){
   const n=2001+d*4+j,rid='MT-'+n;
   if(records.some(r=>r.id===rid))continue;
   const sp=species[(j+d)%4],quantity=sp==='Cattle'?2:sp==='Poultry'?24:4,weight=quantity*(sp==='Cattle'?150:sp==='Poultry'?1.8:20);
   const farmer='Fictional '+prefix[d]+' Holding '+String(j+1).padStart(2,'0'),district=regions[d];
   const abattoir='Fictional '+(d%2?'Mukono':'Kampala')+' Abattoir';
   const r={id:rid,farmer,district,species:sp,quantity,events:[]};
   const data={registered:{farmer,district,species:sp,quantity},tagged:{tag:'UG-'+n,ulits:'Mapping pending'},health_certified:{certificate:'HC-'+n,inspector:'Demo veterinary officer '+prefix[d],location:district,evidence:'Fictional evidence '+n},offered_for_sale:{price:quantity*(sp==='Cattle'?2500000:sp==='Poultry'?24000:250000)},sale_agreed:{buyer:'Fictional Regional Trader '+prefix[d],price:quantity*(sp==='Cattle'?2400000:sp==='Poultry'?22000:240000)},moved:{permit:'MP-'+n,vehicle:'DEMO-'+prefix[d],destination:abattoir},received:{intake:'IN-'+n,abattoir,quantity,condition:'Accepted'},inspected_ante:{inspector:'Demo meat inspector '+prefix[d],finding:'Pass'},slaughtered_halal:{slaughterer:'Demo authorised slaughterer',certifier:'Demo halal authority',certificate:'HAL-'+n},inspected_post:{inspector:'Demo meat inspector '+prefix[d],finding:'Pass'},labelled:{label:'LB'+n,weight}};
   const append=(type,payload,role=who[type][0],channel='App')=>{const time=new Date(Date.now()-(80+d*12+j*7-r.events.length)*3600000).toISOString();r.events.push(makeEvent(r,type,role,payload,channel,'PILOT-'+n+'-'+r.events.length,time))};
   stages.slice(0,stageTargets[j]+1).forEach(t=>append(t,data[t],who[t][0],t==='offered_for_sale'?'USSD':'App'));
   if(stageTargets[j]>=6)append('payment_released',{reference:'DEMO-PAY-'+n,amount:data.sale_agreed.price},'Abattoir operator','Simulated MoMo');
   if(j===0){
    const cw=Math.round(weight/quantity*100)/100;
    for(let c=1;c<=Math.min(quantity,2);c++){
     const carcass='C'+n+'-'+c;
     append('carcass_created',{code:carcass,weight:cw});
     const cuts=sp==='Poultry'?['Breast','Leg']:sp==='Cattle'?['Hindquarter','Forequarter']:['Leg','Shoulder'];
     for(let k=0;k<2;k++){
      const code='CUT'+n+'-'+c+'-'+(k+1),cutWeight=Math.round(cw*(k===0?.35:.3)*100)/100;
      append('cut_created',{parent:carcass,code,cut:cuts[k],weight:cutWeight});
      if(c===1){const retailer=k===0?'Fictional '+prefix[d]+' Butchery A':'Fictional '+prefix[d]+' Butchery B';append('cut_dispatched',{code,retailer,dispatch:'DSP-'+code,temperature:3.8});append('cut_received',{code,retailer},'Butcher / retailer');if(k===0)append('cut_sold',{code,weight:Math.round(cutWeight/2*100)/100,price:Math.round(cutWeight*10000)},'Butcher / retailer')}
     }
    }
    if(d===2)append('flagged',{note:'Fictional cold-chain exception for recall drill'},'Meat inspector');
   }
   if(j===3&&d%2===0){append('sick_reported',{note:'Fictional reduced appetite'},'Farmer','SMS');append('treated',{treatment:'Fictional veterinary treatment',withdrawal:new Date(Date.now()+4*86400000).toISOString().slice(0,10)},'Veterinarian')}
   records.push(r)
  }
 }
 return {...state,records,seq:Math.max(state.seq||1008,3001),schemaVersion:3}
}
