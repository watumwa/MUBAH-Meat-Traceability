import * as M from './model.js';
export const eventGroups=[
 {key:'movement',label:'Livestock movement',types:['moved']},
 {key:'inspection',label:'Health & inspections',types:['health_certified','inspected_ante','inspected_post']},
 {key:'distribution',label:'Meat dispatch & receipt',types:['dispatched','cut_dispatched','received_retail','cut_received']},
 {key:'safety',label:'Safety flags & recalls',types:['flagged','recalled']},
];
export const dateKey=t=>new Date(new Date(t).getTime()+3*3600000).toISOString().slice(0,10);
export function buildAnalytics(records,district='All districts',days=7){
 const scoped=records.filter(r=>district==='All districts'||r.district===district);
 const fullEvents=records.flatMap(r=>r.events).filter(e=>Number.isFinite(Date.parse(e.time)));
 const anchor=fullEvents.length?new Date(Math.max(...fullEvents.map(e=>Date.parse(e.time)))):new Date();
 const end=dateKey(anchor),startDate=new Date(end+'T00:00:00Z');startDate.setUTCDate(startDate.getUTCDate()-(days-1));const start=startDate.toISOString().slice(0,10);
 const all=scoped.flatMap(r=>r.events).filter(e=>Number.isFinite(Date.parse(e.time)));
 const events=all.filter(e=>dateKey(e.time)>=start&&dateKey(e.time)<=end);
 const series=Array.from({length:days},(_,i)=>{const d=new Date(startDate);d.setUTCDate(d.getUTCDate()+i);const key=d.toISOString().slice(0,10);return {date:key,...Object.fromEntries(eventGroups.map(g=>[g.key,events.filter(e=>dateKey(e.time)===key&&g.types.includes(e.type)).length]))}});
 const totals=Object.fromEntries(eventGroups.map(g=>[g.key,events.filter(e=>g.types.includes(e.type)).length]));
 const stageBreakdown=[
  ['Registration & tagging',['registered','tagged']],['Health clearance',['health_certified']],['Trade & logistics',['offered_for_sale','sale_agreed','moved']],['Abattoir & inspection',['received','inspected_ante','slaughtered_halal','inspected_post']],['Labelling & distribution',['labelled','dispatched']],['Retail',['received_retail','retail_sold']]
 ].map(([label,stages])=>({label,count:scoped.filter(r=>stages.includes(M.current(r))).length}));
 const products=scoped.flatMap(r=>M.products(r).filter(p=>p.type==='Cut').map(p=>({p,r})));
 const dispatched=products.filter(({p})=>p.dispatched),received=dispatched.filter(({p})=>p.received);
 return {scoped,events,start,end,series,totals,stageBreakdown,cutMetrics:{labelled:products.length,dispatched:dispatched.length,received:received.length,soldKg:products.reduce((a,{p})=>a+Number(p.sold||0),0),dispatchedKg:dispatched.reduce((a,{p})=>a+p.weight,0),receivingSites:new Set(dispatched.map(({p})=>p.retailer).filter(Boolean)).size},districtRows:M.districts.filter(d=>district==='All districts'||d===district).map(d=>{const r=scoped.filter(x=>x.district===d);return [d,r.length,r.reduce((a,b)=>a+b.quantity,0),r.filter(x=>M.find(x,'labelled')).length,r.filter(M.isFlagged).length,r.filter(x=>M.withdrawalActive(x)&&!M.isFlagged(x)).length]})};
}
