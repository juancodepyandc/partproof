((root)=>{
const cases=[
 {id:'knob',name:'Bench dial',subtitle:'Broken control knob',item:'Push-on dial',mass:14,replacement:7.5,labor:1.5,requirements:[['Profile','D-shaft'],['Bore','6 mm'],['Insertion depth','≥ 12 mm'],['Outside diameter','≤ 29 mm']],stock:[
 ['D-06 · Salvaged dial',0,13,['D-shaft',6,14,27],['Profile outline','Caliper','Depth gauge','Caliper']],
 ['R-06 · Look-alike dial',0,12,['Round',6,14,27],['Profile outline','Caliper','Depth gauge','Caliper']],
 ['U-06 · Unmarked dial',0,12,['D-shaft',6,null,27],['Profile outline','Caliper','Not recorded','Caliper']]
 ],passes:[(v)=>v==='D-shaft',(v)=>v===6,(v)=>v>=12,(v)=>v<=29],unit:['',' mm',' mm',' mm']},
 {id:'foot',name:'Project enclosure',subtitle:'Missing rubber foot',item:'Screw-on bumper',mass:8,replacement:4.2,labor:1,requirements:[['Mount','M3'],['Outside diameter','≤ 14 mm'],['Height','8 mm'],['Contact face','Rubber']],stock:[
 ['RF-08 · Salvaged bumper',0,7,['M3',13,8,'Rubber'],['Thread gauge','Caliper','Caliper','Material label']],
 ['RF-10 · Look-alike bumper',0,8,['M3',13,10,'Rubber'],['Thread gauge','Caliper','Caliper','Material label']],
 ['RF-U · Unmarked bumper',0,7,[null,13,8,'Rubber'],['Not recorded','Caliper','Caliper','Material label']]
 ],passes:[v=>v==='M3',v=>v<=14,v=>v===8,v=>v==='Rubber'],unit:['',' mm',' mm','']},
 {id:'wheel',name:'Mini parts cart',subtitle:'Cracked caster',item:'Stem caster',mass:83,replacement:12,labor:2,requirements:[['Stem','8 mm'],['Socket depth needed','≤ 22 mm'],['Wheel diameter','40 mm'],['Load rating','≥ 15 kg']],stock:[
 ['C-40 · Salvaged caster',0,80,[8,20,40,18],['Caliper','Depth gauge','Caliper','Stamped rating']],
 ['C-50 · Look-alike caster',0,95,[8,20,50,18],['Caliper','Depth gauge','Caliper','Stamped rating']],
 ['C-U · Unrated caster',0,81,[8,20,40,null],['Caliper','Depth gauge','Caliper','Not recorded']]
 ],passes:[v=>v===8,v=>v<=22,v=>v===40,v=>v>=15],unit:[' mm',' mm',' mm',' kg']}
];
function check(c,p){
 const rows=c.requirements.map(([key,need],i)=>{
  const raw=p[3][i],source=p[4][i];const valid=raw!==null&&raw!==undefined&&source==='Not recorded'?false:raw!==null&&raw!==undefined;
  return {key,need,actual:valid?(raw+c.unit[i]):'Unverified',source,state:!valid?'missing':c.passes[i](raw)?'pass':'fail'};
 });
 return {rows,verdict:rows.some(r=>r.state==='fail')?'mismatch':rows.some(r=>r.state==='missing')?'verify':'match'};
}
function withEvidence(c,p,records={}){
 const row=p[3].slice(), sources=p[4].slice();
 for(const [key,r] of Object.entries(records)){
  const i=+key;if(!Number.isInteger(i)||i<0||i>=row.length||row[i]!==null||!r||!['Caliper','Depth gauge','Thread gauge','Stamp / label'].includes(r.method))continue;
  const raw=String(r.value??'').trim();
  if(!raw)continue;
  if(c.unit[i]){const n=Number(raw);if(!Number.isFinite(n)||n<=0||n>5000)continue;row[i]=n;}
  else {if(!/^[A-Za-z0-9 ._-]{1,24}$/.test(raw))continue;row[i]=raw;}
  sources[i]='Local '+r.method;
 }
 return [p[0],p[1],p[2],row,sources];
}
function impact(c,p,verdict){
 if(verdict!=='match')return null;
 return {reuse:p[1]+c.labor,replacement:c.replacement,delta:c.replacement-p[1]-c.labor,retained:p[2]};
}
function brief(c,p){
 const a=check(c,p),b=impact(c,p,a.verdict);
 return ['PARTPROOF / LOCAL REUSE CHECK','Illustrative inventory with optional unverified user records · not live stock or prices',c.name+' / '+c.item,p[0],a.verdict.toUpperCase(),...a.rows.map(x=>[x.key,x.need,x.actual,x.state,x.source].join(' · ')),b?'Illustrative cost: €'+b.reuse.toFixed(2)+' reuse vs €'+b.replacement.toFixed(2)+' buy new. '+b.retained+' g of salvaged part returned to use if installed.':'No savings projected for an unverified fit.','User entries are self-reported, not independently validated; a staff member must confirm a real fit and suitability. Mass is not measured waste avoided or CO₂.'].join('\n')+'\n';
}
const handleSpacings=[96,128];
function compareHandle(raw,kind='measured'){
 const n=String(raw??'').trim() ? Number(raw) : NaN;
 const spacing=Number.isFinite(n)&&n>=0.1&&n<=2000?n:null;
 return {spacing,kind:spacing===null?'missing':kind==='sample'?'sample':'self-reported', candidates:handleSpacings.map(mm=>{
  const delta=spacing===null?null:Number(Math.abs(spacing-mm).toPrecision(10));
  return {mm,delta,verdict:delta===null?'missing':spacing===mm?'pass':'fail'};
 })};
}
function handleReceipt(report){
 return ['PARTPROOF / DRAWER HANDLE CHECK','Illustrative candidates; no model, stock, price or fit guarantee.',
  report.spacing===null?'Drawer spacing: not recorded':'Drawer spacing: '+report.spacing+' mm ('+report.kind+')',
  ...report.candidates.map(c=>c.mm+' mm · '+(c.verdict==='missing'?'not evaluated':c.verdict==='pass'?'same nominal spacing':c.delta+' mm difference')),
  'Check screw size, length and clearance before fitting. No physical fit was verified.',
  'Common spacings reference: https://www.ikea.com/ch/en/cat/kitchen-knobs-handles-16298/'].join('\n')+'\n';
}
const api={cases,check,withEvidence,impact,brief,compareHandle,handleReceipt};if(typeof module!=='undefined')module.exports=api;else root.PP=api;
})(globalThis);
