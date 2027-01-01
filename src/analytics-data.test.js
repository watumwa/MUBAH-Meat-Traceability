import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from './model.js';
import {buildAnalytics,dateKey,eventGroups} from './analytics-data.js';
test('analytics reconciles with the seed and date/district scopes',()=>{
 const state=M.seed(),records=state.records;
 const a=buildAnalytics(records,'All districts',7);
 assert.equal(a.stageBreakdown.reduce((n,s)=>n+s.count,0),records.length);
 assert.equal(a.districtRows.reduce((n,r)=>n+r[1],0),records.length);
 for(const g of eventGroups){assert.equal(a.totals[g.key],a.series.reduce((n,d)=>n+d[g.key],0));assert.equal(a.totals[g.key],a.events.filter(e=>g.types.includes(e.type)).length)}
 const d=buildAnalytics(records,'Mukono',30);assert(d.scoped.every(r=>r.district==='Mukono'));assert.equal(d.series.length,30);assert.equal(d.districtRows.length,1);
 assert.equal(a.cutMetrics.dispatchedKg,records.flatMap(M.products).filter(p=>p.type==='Cut'&&p.dispatched).reduce((n,p)=>n+p.weight,0));
 assert.equal(dateKey('2026-12-31T22:00:00Z'),'2027-01-01');
});
