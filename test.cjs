const test=require('node:test'),a=require('node:assert/strict'),P=require('./engine');
for(const c of P.cases){
 test(c.id+' supports fixture fit, rejects visual decoy and blocks unknowns',()=>{
  let results=c.stock.map(p=>P.check(c,p));a.deepEqual(results.map(x=>x.verdict),['match','mismatch','verify']);
  a.equal(results[1].rows.filter(x=>x.state==='fail').length,1);
  a.equal(results[2].rows.filter(x=>x.state==='missing').length,1);
  a.equal(P.impact(c,c.stock[1],'mismatch'),null);
  a.equal(P.impact(c,c.stock[2],'verify'),null);
 });
}
test('assumptions and measured versus missing distinct in receipts',()=>{
 const c=P.cases[0];
 a.match(P.brief(c,c.stock[0]),/€1\.50 reuse vs €7\.50 buy new/);
 a.match(P.brief(c,c.stock[0]),/13 g of salvaged part/);
 a.match(P.brief(c,c.stock[0]),/not measured waste avoided or CO₂/);
 a.match(P.brief(c,c.stock[2]),/No savings projected/);
});
test('failed measurement outranks unknown measurement',()=>{
 const c=P.cases[0]; const p=['mixed',0,10,['Round',6,null,27],['Label','Caliper','Not recorded','Caliper']];
 a.equal(P.check(c,p).verdict,'mismatch');
});
test('a value without a recorded source is not proof',()=>{
 const c=P.cases[0]; const p=['mixed',0,10,['D-shaft',6,14,27],['Not recorded','Caliper','Caliper','Caliper']];
 a.equal(P.check(c,p).verdict,'verify');
});
test('a scratched-out depth can be recorded with provenance and changes the verdict',()=>{
 const c=P.cases[0], p=c.stock[2];
 const valid=P.withEvidence(c,p,{2:{value:'13.5',method:'Depth gauge'}});
 const fail=P.withEvidence(c,p,{2:{value:'10',method:'Depth gauge'}});
 a.equal(P.check(c,valid).verdict,'match');
 a.equal(P.check(c,fail).verdict,'mismatch');
 a.equal(P.check(c,p).verdict,'verify');
 a.match(P.brief(c,valid),/Local Depth gauge/);
 a.match(P.brief(c,valid),/not independently validated/);
 a.equal(P.withEvidence(c,p,{2:{value:'12',method:''}})[3][2],null);
 a.equal(P.withEvidence(c,p,{0:{value:'Round',method:'Stamp / label'}})[3][0],'D-shaft');
});
const handles = require('./engine.js');
require('node:test')('handle compares 96/128, preserving evidence provenance and blocking unknowns',()=>{
 const assert=require('node:assert/strict');
 for(const bad of ['',null,'abc',-1,2001]) assert.deepEqual(handles.compareHandle(bad).candidates.map(x=>x.verdict),['missing','missing']);
 const sample=handles.compareHandle(96,'sample');
 assert.deepEqual(sample.candidates.map(c=>[c.verdict,c.delta]),[['pass',0],['fail',32]]);
 assert.match(handles.handleReceipt(sample),/96 mm \(sample\)/);
 const entry=handles.compareHandle('128');
 assert.deepEqual(entry.candidates.map(c=>[c.verdict,c.delta]),[['fail',32],['pass',0]]);
 assert.match(handles.handleReceipt(entry),/128 mm \(self-reported\)/);
 assert.match(handles.handleReceipt(entry),/No physical fit was verified/);
 assert.deepEqual(handles.compareHandle('99.5').candidates.map(c=>c.delta),[3.5,28.5]);
 assert.deepEqual(handles.compareHandle('96.0000001').candidates.map(c=>c.verdict),['fail','fail']);
});

const {evaluateHandle,fullHandleReceipt}=P;
const demo={spacing:'96',thickness:'19',error:'0.3',method:'Caliper',thread:'M4',threadSource:'Screw gauge'};
test('multi-evidence fixture resolves 96 mm M4 only; same-spacing M5 and 128 mm fail',()=>{
 const r=evaluateHandle(demo,'sample');
 a.deepEqual(r.candidates.map(c=>c.verdict),['match','mismatch','mismatch']);
 a.equal(r.candidates[2].rows[1].state,'fail');a.equal(r.candidates[0].impact.retained,41);a.equal(r.candidates[1].impact,null);
 a.match(fullHandleReceipt(r),/Evidence: sample/);a.match(fullHandleReceipt(r),/No physical fit was verified/);
});
test('numeric overlap is unresolved, not false certainty; unrelated mismatch dominates',()=>{
 const r=evaluateHandle({...demo,spacing:'96.4',error:'.3'});
 a.equal(r.candidates[0].rows[0].state,'missing');a.match(r.candidates[0].rows[0].reason,/boundary/);
 a.equal(r.candidates[0].verdict,'verify');a.equal(r.candidates[0].impact,null);
 a.equal(r.candidates[2].verdict,'mismatch');
});
test('blank, no method, no uncertainty, bad thread source cannot become fit',()=>{
 for(const patch of [{spacing:''},{method:''},{error:''},{error:'0'},{error:'6'},{thickness:'NaN'},{thread:''},{threadSource:''}]){
  const r=evaluateHandle({...demo,...patch});a.notEqual(r.candidates[0].verdict,'match');a.equal(r.candidates[0].impact,null);
 }
 a.deepEqual(evaluateHandle().candidates.map(c=>c.verdict),['verify','verify','verify']);
});
test('a different screw or panel thickness is rejected despite matching spacing',()=>{
 const r=evaluateHandle({...demo,thickness:'25'});
 a.equal(r.candidates[0].rows[2].state,'fail');a.equal(r.candidates[0].verdict,'mismatch');
 const t=evaluateHandle({...demo,thread:'M5'});
 a.deepEqual(t.candidates.map(c=>c.verdict),['mismatch','mismatch','match']);
});
test('legacy numeric invalid, blank source, nonnumeric cannot count as proof',()=>{
 const c=P.cases[0];
 for(const p of [
 ['broken',0,10,['D-shaft',6,14,-1],['Label','Caliper','Caliper','Caliper']],
 ['broken',0,10,['D-shaft',6,14,27],['','Caliper','Caliper','Caliper']],
 ['broken',0,10,['D-shaft',6,14,'27'],['Label','Caliper','Caliper','Caliper']]
 ]) a.equal(P.check(c,p).verdict,'verify');
});
test('OEM facts have real reference IDs, immutable provenance and no invented tolerances',()=>{
 a.deepEqual(P.oemInventory.map(x=>[x.id,x.spacing,x.thread]),[['155.00.040',96,'M4'],['155.00.041',128,'M4'],['102.12.083',128,'8-32']]);
 a.ok(P.oemInventory.every(x=>x.tolerance===null&&x.panelThickness===null&&x.source.includes('hafele.com')));
});
const reading={spacing:'128',error:'0.3',method:'Caliper',thread:'M4',threadSource:'Screw gauge'};
test('OEM 128 M4 only one shortlist, 8-32 and 96 mm conflict and no final fit',()=>{
 const r=P.evaluateOEM(reading);
 a.deepEqual(r.candidates.map(c=>c.verdict),['conflict','shortlist','conflict']);
 a.ok(r.candidates.every(c=>c.impact===null&&c.fitVerified===false));
});
test('OEM 128 8-32 is not M4',()=>{
 a.deepEqual(P.evaluateOEM({...reading,thread:'8-32'}).candidates.map(c=>c.verdict),['conflict','conflict','shortlist']);
});
test('OEM missing source or uncertainty prevents shortlist',()=>{
 for(const bad of [{method:''},{threadSource:''},{thread:''},{error:''},{spacing:'NaN'},{spacing:'-1'},{error:'0'},{method:'Depth gauge'}]){
  a.ok(P.evaluateOEM({...reading,...bad}).candidates.every(c=>c.verdict!=='shortlist'));
 }
});
test('OEM nominal outside reported measurement interval is discrepancy, not assumed tolerance',()=>{
 const r=P.evaluateOEM({...reading,spacing:'127.6',error:'0.3'});
 a.equal(r.candidates[1].verdict,'conflict');
 a.match(P.oemReceipt(r),/tolerance unknown/i);
});
test('OEM receipt reports source, reading, conflict, remaining inspections and no savings',()=>{
 const t=P.oemReceipt(P.evaluateOEM(reading,'sample'));
 for(const re of [/simulated/i,/128\s*±\s*0\.3 mm/i,/155\.00\.041/,/102\.12\.083/,/8-32/,/https:\/\/www\.hafele\.com/,/panel thickness/i,/screw length/i,/no physical fit/i,/no savings/i])a.match(t,re);
});
test('photo reading scales hole spacing from the card edge and reports its uncertainty',()=>{
 const card=[{x:100,y:400},{x:700,y:400}]; // 600 px = 85.6 mm
 const r=P.photoMeasure({reference:card,holes:[{x:120,y:200},{x:120+96/85.6*600,y:200}]});
 a.equal(r.ok,true);a.equal(r.spacing,96);a.equal(r.method,P.PHOTO_METHOD);
 a.ok(r.error>=0.5&&r.error<=5);
 const wide=P.photoMeasure({reference:card,holes:[{x:0,y:0},{x:128/85.6*600,y:0}]});
 a.equal(wide.spacing,128);
});
test('photo reading refuses unusable marks instead of guessing',()=>{
 const card=[{x:0,y:0},{x:600,y:0}];
 a.equal(P.photoMeasure({reference:card,holes:[{x:0,y:0}]}).ok,false);
 a.equal(P.photoMeasure({reference:[{x:0,y:0},{x:100,y:0}],holes:[{x:0,y:0},{x:110,y:0}]}).ok,false);
 a.equal(P.photoMeasure({reference:card,holes:[{x:0,y:0},{x:10,y:0}]}).ok,false);
 a.equal(P.photoMeasure({reference:card,holes:[{x:0,y:0},{x:2000,y:0}]}).ok,false);
 a.equal(P.photoMeasure({reference:card,holes:[{x:0,y:0},{x:NaN,y:0}]}).ok,false);
});
test('a photo reading is evidence, but too coarse to confirm a 1 mm band',()=>{
 const card=[{x:100,y:400},{x:700,y:400}];
 const r=P.photoMeasure({reference:card,holes:[{x:120,y:200},{x:120+96/85.6*600,y:200}]});
 const h=P.evaluateHandle({spacing:String(r.spacing),thickness:'19',error:String(r.error),method:r.method,thread:'M4',threadSource:'Screw gauge'});
 const by=Object.fromEntries(h.candidates.map(c=>[c.id,c.verdict]));
 a.equal(h.evidence.source,P.PHOTO_METHOD);
 a.equal(Object.values(by).includes('match'),false,'photo alone must not certify a fit');
 a.equal(h.candidates.filter(c=>c.verdict==='mismatch').length>=1,true,'photo still rules out a 128 mm look-alike');
 const o=P.evaluateOEM({spacing:String(r.spacing),error:String(r.error),method:r.method,thread:'M4',threadSource:'Screw gauge'});
 a.equal(o.candidates.find(c=>c.id==='155.00.041').verdict,'conflict');
});
