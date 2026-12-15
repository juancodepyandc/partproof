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
