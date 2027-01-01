export const districts=['Kampala','Wakiso','Mukono','Buikwe','Mpigi','Kayunga','Luwero'];
export const roles=['Association administrator','Field agent','Farmer','Agrodealer','Veterinarian','Livestock trader','Transporter','Abattoir operator','Meat inspector','Halal slaughterer / certifier','Butcher / retailer','Regulator','Consumer'];
export const stages=['registered','tagged','health_certified','offered_for_sale','sale_agreed','moved','received','inspected_ante','slaughtered_halal','inspected_post','labelled','dispatched','received_retail','retail_sold'];
export const names={registered:'Registered',tagged:'Tagged',health_certified:'Health cleared',offered_for_sale:'Offered for sale',sale_agreed:'Sale agreed',moved:'In transit',received:'Abattoir received',inspected_ante:'Ante-mortem passed',slaughtered_halal:'Halal slaughter',inspected_post:'Post-mortem passed',labelled:'Labelled',dispatched:'Dispatched',received_retail:'Retail received',retail_sold:'Retail sold',sick_reported:'Sickness reported',treated:'Treatment recorded',flagged:'Flagged',recalled:'Recalled',corrected:'Correction',temperature_logged:'Temperature logged',payment_released:'Payment released'};
export const who={registered:['Field agent'],tagged:['Field agent'],sick_reported:['Farmer','Field agent'],treated:['Veterinarian','Agrodealer'],health_certified:['Veterinarian'],offered_for_sale:['Farmer','Field agent'],sale_agreed:['Farmer','Livestock trader'],moved:['Transporter'],received:['Abattoir operator'],inspected_ante:['Meat inspector'],slaughtered_halal:['Halal slaughterer / certifier'],inspected_post:['Meat inspector'],labelled:['Abattoir operator'],dispatched:['Abattoir operator'],received_retail:['Butcher / retailer'],retail_sold:['Butcher / retailer'],flagged:['Meat inspector','Regulator'],recalled:['Regulator'],corrected:['Association administrator','Regulator'],temperature_logged:['Transporter','Abattoir operator','Butcher / retailer'],payment_released:['Abattoir operator']};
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
 payment_released:[['reference','Settlement reference']]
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
 if(type==='labelled'&&state.records.some(x=>find(x,'labelled')?.data.label?.toUpperCase()===data.label.toUpperCase()))return reject(state,subject,type,role,'Label code already exists.');
 const safe={...data};delete safe.farmerPIN;delete safe.buyerPIN;delete safe.pin;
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
 return {records,seq:1008,rejections:[],queue:[],parties:[{name:'Demo veterinary officer',role:'Veterinarian',district:'Wakiso',license:'DEMO-VET-01'},{name:'Demo halal authority',role:'Halal slaughterer / certifier',district:'Kampala',license:'DEMO-HAL-01'}],verificationCount:0}
}
export function checkLabel(state,code){return state.records.find(r=>find(r,'labelled')?.data.label?.toUpperCase()===String(code).trim().toUpperCase())}
export function auditOK(r){return r.events.every((e,i)=>{const {hash,signature,...base}=e;return e.previous===(i?r.events[i-1].hash:'GENESIS')&&hash===fingerprint(JSON.stringify(base))})}
export function availableActions(r,role){return Object.keys(who).filter(t=>t!=='registered'&&who[t].includes(role)&&((stages.includes(t)&&stages.indexOf(t)===stages.indexOf(current(r))+1)||['sick_reported','treated','flagged','recalled','corrected','temperature_logged'].includes(t)))}
