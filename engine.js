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
  const raw=p[3][i],source=p[4][i];const valid=raw!==null&&raw!==undefined&&typeof source==='string'&&source.trim()!==''&&source!=='Not recorded'&&(c.unit[i]?typeof raw==='number'&&Number.isFinite(raw)&&raw>0:typeof raw==='string'&&raw.trim()!=='');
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

// Demonstration inventory only. Ranges are hypothetical acceptance bands, not manufacturer specs.
const handleInventory=[
 {id:'H96-M4',label:'96 mm · salvaged M4',spacing:[95.5,96.5],thread:'M4',thickness:[16,22],mass:41,cost:0},
 {id:'H128-M4',label:'128 mm · look-alike',spacing:[127.5,128.5],thread:'M4',thickness:[16,22],mass:47,cost:0},
 {id:'H96-M5',label:'96 mm · different thread',spacing:[95.5,96.5],thread:'M5',thickness:[18,24],mass:44,cost:0}
];
const num=(v,min,max)=>typeof v==='string'||typeof v==='number' ? (String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null) : null;
function intervalRow(name,value,error,limits,source){
 const need=limits.join('–')+' mm';
 if(value===null||source===null)return {key:name,need,actual:'Not recorded',state:'missing',reason:'Record measurement and method.'};
 const lo=value-error,hi=value+error;
 const state=hi<limits[0]||lo>limits[1]?'fail':lo>=limits[0]&&hi<=limits[1]?'pass':'missing';
 return {key:name,need,actual:value+' ± '+error+' mm',source,state,reason:state==='pass'?'Entire reading interval fits fixture band.':state==='fail'?'Reading interval does not overlap fixture band.':'Reading overlaps boundary; measure more precisely.'};
}
function evaluateHandle(raw={},kind='self-reported'){
 const source=['Caliper','Ruler','Depth gauge',PHOTO_METHOD].includes(raw.method)?raw.method:null;
 const spacing=num(raw.spacing,.1,2000), thickness=num(raw.thickness,.1,200);
 const error=num(raw.error,.1,5);
 const thread=['M4','M5'].includes(raw.thread)?raw.thread:null;
 const threadSource=['Screw gauge','Part marking'].includes(raw.threadSource)?raw.threadSource:null;
 const evidence={spacing,thickness,error,source,thread,threadSource};
 const candidates=handleInventory.map(h=>{
  const rows=[
   intervalRow('Screw centres',error===null?null:spacing,error??0,h.spacing,source),
   {key:'Thread',need:h.thread,actual:thread&&threadSource?thread:'Not recorded',source:threadSource,state:!thread||!threadSource?'missing':thread===h.thread?'pass':'fail',reason:!thread||!threadSource?'Verify the thread with a gauge or marking.':thread===h.thread?'Recorded thread matches fixture.':'Different thread; do not substitute.'},
   intervalRow('Panel thickness',error===null?null:thickness,error??0,h.thickness,source)
  ];
  const verdict=rows.some(r=>r.state==='fail')?'mismatch':rows.some(r=>r.state==='missing')?'verify':'match';
  return {id:h.id,label:h.label,rows,verdict,impact:verdict==='match'?{reuse:h.cost+1.5,replacement:7.5,retained:h.mass}:null};
 });
 return {kind:kind==='sample'?'sample':'self-reported',evidence,candidates};
}
function fullHandleReceipt(r){
 return ['PARTPROOF / DRAWER HANDLE EVIDENCE CHECK','Synthetic candidate inventory and acceptance bands — not manufacturer specifications.',
 'Evidence: '+r.kind+'; no independent validation.',
 ...r.candidates.flatMap(c=>[c.id+' · '+c.verdict.toUpperCase(),...c.rows.map(x=>[x.key,x.need,x.actual,x.state,x.source||'Not recorded',x.reason].join(' · ')),
 c.impact?'Illustrative scenario: €'+c.impact.reuse.toFixed(2)+' reuse vs €'+c.impact.replacement.toFixed(2)+' buy new; '+c.impact.retained+' g of salvaged part returned to use if installed.':'No reuse estimate: mismatch or unresolved evidence.']),
 'Check actual part condition, screw length, mounting clearance and suitability before installation. No physical fit was verified. No verified waste or CO₂ savings.'].join('\n')+'\n';
}
// Photo reading: a card of known size sets the scale; two clicked hole centres give the spacing.
const PHOTO_METHOD='Photo, card scale';
const CARD_WIDTH_MM=85.6, CARD_HEIGHT_MM=53.98; // ISO/IEC 7810 ID-1 (bank or student card)
function photoMeasure(input={}){
 const card=input.card||input.reference||[],holes=input.holes||[];
 const pts=[...card,...holes];
 const valid=q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y);
 if((card.length!==2&&card.length!==3)||holes.length!==2||!pts.every(valid))return {ok:false,reason:'Mark the card corners and both hole centres.'};
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const long=d(card[0],card[1]),gap=d(holes[0],holes[1]);
 const click=Number.isFinite(input.clickPx)&&input.clickPx>0?input.clickPx:3;
 if(long<150)return {ok:false,reason:'The card is too small in the photo. Move closer so its edge spans more of the image.'};
 if(gap<30)return {ok:false,reason:'The two hole marks are too close together.'};
 // With a third corner, the card's own shape tells us how far the photo is from straight on.
 let tilt=null;
 if(card.length===3){
  const short=d(card[1],card[2]);
  if(short<60)return {ok:false,reason:'Mark the third corner at the end of the card\u2019s short edge.'};
  const ux=(card[0].x-card[1].x)/long,uy=(card[0].y-card[1].y)/long,vx=(card[2].x-card[1].x)/short,vy=(card[2].y-card[1].y)/short;
  const cos=Math.abs(ux*vx+uy*vy);
  tilt=Math.max(Math.abs((long/short)/(CARD_WIDTH_MM/CARD_HEIGHT_MM)-1),cos);
  if(cos>0.12)return {ok:false,reason:'The three card marks do not form a right-angled corner. Mark the two ends of the long edge, then the end of the short edge.',tilt};
  if(tilt>0.08)return {ok:false,reason:'The card looks distorted by about '+Math.round(tilt*100)+' %: the photo is taken at an angle. Retake it from straight above.',tilt};
 }
 const ratio=gap/long;
 if(ratio>3)return {ok:false,reason:'The holes are more than three card widths apart. Use a ruler or caliper instead.'};
 const mm=ratio*CARD_WIDTH_MM;
 // Two clicks per distance, each off by up to `click` px, plus the measured card distortion
 // (at least 1 %, or 2 % when it could not be measured) for the card not lying in the handle plane.
 const placement=tilt===null?0.02:Math.max(0.01,tilt);
 const relative=Math.hypot(2*click/long,2*click/gap)+placement;
 const raw=Math.ceil(mm*relative*10)/10;
 if(raw>5)return {ok:false,reason:'Too uncertain (about ± '+raw+' mm). Take the photo closer and straight on, with the card next to the holes.',spacing:Math.round(mm*10)/10,error:raw,tilt};
 const error=Math.max(0.5,raw);
 return {ok:true,spacing:Math.round(mm*10)/10,error,method:PHOTO_METHOD,referenceMm:CARD_WIDTH_MM,tilt};
}
// Snapshot of manufacturer facts, not a component tolerance or fit certificate.
const oemSource='https://www.hafele.com/us/en/product/pull-vogue/P-00853579/';
const oemInventory=Object.freeze([
 {id:'155.00.040',spacing:96,thread:'M4'},
 {id:'155.00.041',spacing:128,thread:'M4'},
 {id:'102.12.083',spacing:128,thread:'8-32'}
].map(x=>Object.freeze({...x,source:oemSource,tolerance:null,panelThickness:null})));
function evaluateOEM(raw={},kind='self-reported'){
 const spacing=num(raw.spacing,.1,2000),error=num(raw.error,.1,5);
 const source=['Caliper','Ruler',PHOTO_METHOD].includes(raw.method)?raw.method:null;
 const thread=['M4','M5','8-32'].includes(raw.thread)?raw.thread:null;
 const threadSource=['Screw gauge','Part marking'].includes(raw.threadSource)?raw.threadSource:null;
 const evidence={spacing,error,source,thread,threadSource};
 const candidates=oemInventory.map(o=>{
  const hasSpacing=spacing!==null&&error!==null&&source!==null;
  const delta=hasSpacing?Math.abs(o.spacing-spacing):null;
  const centre=delta===null?'unknown':delta<=error+1e-9?'consistent':'conflict';
  const threadState=!thread||!threadSource?'unknown':thread===o.thread?'consistent':'conflict';
  const verdict=centre==='conflict'||threadState==='conflict'?'conflict':centre==='consistent'&&threadState==='consistent'?'shortlist':'unresolved';
  return {...o,centre,threadState,verdict,fitVerified:false,impact:null};
 });
 return {kind:kind==='sample'?'simulated':'self-reported',evidence,candidates};
}
function oemReceipt(r){
 const x=r.evidence;
 return ['PARTPROOF / MANUFACTURER REFERENCE SCREEN','Häfele Vogue, polished chrome, source snapshot checked 23 December 2026.',
 'Reading type: '+r.kind+'; no independent verification.',
 'Centre spacing: '+(x.spacing!==null&&x.error!==null&&x.source?x.spacing+' ± '+x.error+' mm ('+x.source+')':'unknown'),
 'Thread: '+(x.thread&&x.threadSource?x.thread+' ('+x.threadSource+')':'unknown'),
 ...r.candidates.map(c=>[c.id,c.spacing+' mm',c.thread,c.centre,c.threadState,c.verdict,'tolerance unknown'].join(' · ')),
 'Manufacturer source: '+oemSource,
 'Nominal shortlist only; not a fit decision. Verify panel thickness, screw length, mounting clearance, actual condition, and tolerance with the specific part. No physical fit verified. No savings estimated.'].join('\n')+'\n';
}
const api={cases,check,withEvidence,impact,brief,compareHandle,handleReceipt,evaluateHandle,fullHandleReceipt,handleInventory,oemInventory,evaluateOEM,oemReceipt,photoMeasure,PHOTO_METHOD,CARD_WIDTH_MM,CARD_HEIGHT_MM};if(typeof module!=='undefined')module.exports=api;else root.PP=api;
})(globalThis);
