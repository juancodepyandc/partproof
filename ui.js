const E=PP,$=id=>document.getElementById(id);
let c=E.cases[0], index=0, measurements={};
try{const data=JSON.parse(localStorage.getItem('partproof-evidence-v1')||'{}');if(data&&typeof data==='object')measurements=data;}catch{}
const key=()=>c.id+'-'+index;
const current=()=>E.withEvidence(c,c.stock[index],measurements[key()]);
function persist(){try{localStorage.setItem('partproof-evidence-v1',JSON.stringify(measurements));}catch{}}

$('device').replaceChildren(new Option('Drawer handle · Screw spacing','handle'),...E.cases.map((d,i)=>new Option(d.name+' · '+d.subtitle,i)),new Option('Manufacturer references · Häfele Vogue','oem'));
const labels={match:'✓ Fit supported by fixture',mismatch:'× Do not substitute',verify:'! Needs measurement'};
const partsArt={
 knob:'<path d="M83 125v-40c0-22 35-41 77-41s77 19 77 41v40c0 20-35 38-77 38s-77-18-77-38Z"/><ellipse cx="160" cy="85" rx="77" ry="40"/><path d="M140 69h28c18 0 24 11 24 16s-6 15-24 15h-28Z"/><path d="M101 104v39m18-30v39m21-33v39m22-36v40m22-42v38m24-45v39m17-50v40"/>',
 foot:'<path d="M100 121l14-42c6-11 24-20 46-20s41 8 47 20l13 42c0 11-27 21-60 21s-60-10-60-21Z"/><ellipse cx="160" cy="120" rx="60" ry="23"/><path d="M153 61V37h14v24m-14-17 14 4m-14 3 14 4"/>',
 wheel:'<ellipse cx="183" cy="112" rx="48" ry="46"/><ellipse cx="183" cy="112" rx="30" ry="29"/><circle cx="183" cy="112" r="10"/><path d="M159 69l-44 17c-18 17-11 46 0 60l43 8m-39-71V63l28-11 39 15m-38-15V26l17-7 12 7v36m-29-36 29 1"/>'
};
function render(){
 const p=current(),report=E.check(c,p), estimate=E.impact(c,p,report.verdict), local=p[4].some(x=>x.startsWith('Local '));
 const label=local&&report.verdict==='match'?'✓ Fits recorded dimensions':labels[report.verdict];
 $('subtitle').textContent=c.item+' · '+c.stock.length+' local fixture records';
 $('parts').replaceChildren(...c.stock.map((s,i)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(i===index));b.textContent=s[0];b.onclick=()=>{index=i;render();$('parts').children[i].focus();};return b;
 }));
 $('figure').className.baseVal=report.verdict;
 $('figure').setAttribute('aria-label',c.item+' schematic; '+label);
 $('figure').innerHTML='<path class="ruler" d="M46 35H274M46 145H274M49 32V148M270 32V148"/><g class="partshape">'+partsArt[c.id]+'</g><text x="54" y="52">DETAIL 0'+(index+1)+'</text>';
 $('outcome').textContent=label;$('outcome').className='outcome '+report.verdict;
 $('pname').textContent=p[0].split(' · ')[1];
 $('evidence').replaceChildren(...report.rows.map(r=>{
  const tr=document.createElement('tr');[r.key,r.need,r.actual].forEach((value,i)=>{
   const td=document.createElement('td');td.textContent=value;
   if(i===2){td.className=r.state;const note=document.createElement('small');note.textContent=({pass:'Pass',fail:'Mismatch',missing:'Missing'})[r.state]+' · '+(r.source.startsWith('Local ')?'User recorded: '+r.source.slice(6).toLowerCase():'Fixture '+r.source.toLowerCase());td.append(note);}
   tr.append(td);
  });return tr;
 }));
 $('metrics').innerHTML=estimate?'<div><strong>€'+estimate.reuse.toFixed(2)+'</strong><span>illustrative reuse cost</span></div><div><strong>€'+estimate.replacement.toFixed(2)+'</strong><span>illustrative buy-new cost</span></div><div><strong>'+estimate.retained+' g</strong><span>salvaged part back in use</span></div>':'<div class="empty">No reuse estimate until every required check passes.</div>';
 $('footnote').textContent=estimate?'Fixtures assume successful reuse. Mass is not measured waste avoided or CO₂.':report.verdict==='mismatch'?'At least one essential constraint fails. Visual similarity does not override a measured mismatch.':'Record the missing measurement before recommending a fit.';
 const slot=c.stock[index][3].indexOf(null), existing=measurements[key()]?.[slot];
 $('verify').hidden=slot<0;
 if(slot>=0){
  $('measurelabel').textContent='Record '+c.requirements[slot][0].toLowerCase()+ (c.unit[slot]?' ('+c.unit[slot].trim()+')':'');
  $('measurement').type=c.unit[slot]?'number':'text';
  $('measurement').step='any';
  $('measurement').placeholder=c.unit[slot]?'Enter observed value':'Enter observed marking';
  $('measurement').value=existing?.value??'';
  $('method').value=existing?.method??'';
  $('forget').hidden=!existing;
 }
 $('measurementMsg').textContent='';
 $('download').textContent='';
}
$('device').onchange=()=>{
 const handle=$('device').value==='handle',oem=$('device').value==='oem';$('handles').hidden=!handle;$('legacy').hidden=handle||oem;$('oem').hidden=!oem;$('workflow-note').textContent=oem?'Manufacturer nominal references only. No physical fit, prices or stock verified.':'Fixture examples only. No live prices, stock or field measurements.';if(oem){renderOEM();return;}
 if(handle){renderHandles();return;}
 c=E.cases[+$('device').value];index=0;render();
};
$('save').onclick=()=>{
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([E.brief(c,current())],{type:'text/plain;charset=utf-8'}));
 link.href=url;link.download='partproof-receipt.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 $('download').textContent='Receipt downloaded.';
};
$('verify').onsubmit=e=>{
 e.preventDefault();
 const record={value:$('measurement').value,method:$('method').value},slot=c.stock[index][3].indexOf(null);
 const made=E.withEvidence(c,c.stock[index],{[slot]:record});
 if(made[3][slot]===null){$('measurementMsg').textContent='Enter a valid positive measurement or short part marking, and the method.';return;}
 measurements[key()]={[slot]:record};persist();render();$('measurementMsg').textContent='Evidence recorded on this device.';
};
$('forget').onclick=()=>{delete measurements[key()];persist();render();$('measurement').focus();};
render();


const fieldIds=['spacing','thickness','uncertainty','handle-method','thread','thread-source'];
let handle=E.evaluateHandle(),checked=false,handleOrigin='self-reported';
window.PartProofHandleOrigin=o=>{if(o)handleOrigin=o;return handleOrigin;};
function readHandle(){return {spacing:$('spacing').value,thickness:$('thickness').value,error:$('uncertainty').value,method:$('handle-method').value,thread:$('thread').value,threadSource:$('thread-source').value};}
function renderHandles(){
 const supported=handle.candidates.filter(c=>c.verdict==='match').length;
 $('handle-result').textContent=!checked?'No committed reading: run the evidence checks.':(handle.kind==='sample'?'SIMULATED EXAMPLE · ':'SELF-REPORTED EVIDENCE · ')+(supported?supported+(supported===1?' candidate supported':' candidates supported')+' by these fixture checks.':'No candidate supported yet.');
 $('handle-evidence').replaceChildren(...handle.candidates.map(c=>{
  const card=document.createElement('article');card.className='candidate '+c.verdict;card.setAttribute('data-spare',c.id);
  const title=document.createElement('h3');title.textContent=c.label;
  const badge=document.createElement('strong');badge.className='verdict '+c.verdict;badge.textContent={match:'✓ Evidence supports this fixture',mismatch:'× Do not substitute',verify:'! Needs evidence'}[c.verdict];
  card.append(title,badge);
  const list=document.createElement('dl');
  for(const r of c.rows){
   const dt=document.createElement('dt');dt.textContent=r.key+' · '+r.need;
   const dd=document.createElement('dd');dd.className=r.state;dd.textContent=r.actual+' · '+{pass:'Pass',fail:'Mismatch',missing:'Unverified'}[r.state];
   const why=document.createElement('small');why.textContent=r.reason;dd.append(why);list.append(dt,dd);
  }
  card.append(list);
  const detail=document.createElement('p');detail.className='impact-line';
  detail.textContent=c.impact?'Illustrative: €'+c.impact.reuse.toFixed(2)+' reuse vs €'+c.impact.replacement.toFixed(2)+' new · '+c.impact.retained+' g returned to use if installed.':'No reuse estimate until every required check passes.';
  card.append(detail);return card;
 }));
 $('save-handle').disabled=!checked;$('handle-download').textContent='';
}
$('handleform').onsubmit=e=>{e.preventDefault();handle=E.evaluateHandle(readHandle(),handleOrigin);checked=true;renderHandles();};
for(const id of fieldIds){$(id).addEventListener('input',()=>{if(checked){checked=false;handle=E.evaluateHandle();renderHandles();}})}
$('sample-spacing').onclick=()=>{handleOrigin='sample';
 const demo=['96','19','0.3','Caliper','M4','Screw gauge'];fieldIds.forEach((id,i)=>{$(id).value=demo[i]});
 handle=E.evaluateHandle(readHandle(),'sample');checked=true;renderHandles();
};
$('reset-spacing').onclick=()=>{handleOrigin='self-reported';fieldIds.forEach(id=>{$(id).value=''});checked=false;handle=E.evaluateHandle();renderHandles();$('spacing').focus();};
$('save-handle').onclick=()=>{
 if(!checked)return;
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([E.fullHandleReceipt(handle)],{type:'text/plain;charset=utf-8'}));
 a.href=url;a.download='partproof-handle-receipt.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 $('handle-download').textContent='Handle receipt downloaded.';
};
const oemFields=['oem-spacing','oem-error','oem-method','oem-thread','oem-thread-source'];
let oemReport=E.evaluateOEM(),oemChecked=false,oemOrigin='self-reported';
window.PartProofOemOrigin=o=>{if(o)oemOrigin=o;return oemOrigin;};
function readOEM(){return {spacing:$('oem-spacing').value,error:$('oem-error').value,method:$('oem-method').value,thread:$('oem-thread').value,threadSource:$('oem-thread-source').value};}
function renderOEM(){
 $('oem-result').textContent=!oemChecked?'No committed reading: screen the references.':oemReport.kind.toUpperCase()+' · '+oemReport.candidates.filter(x=>x.verdict==='shortlist').length+' nominal shortlist candidate(s). No verified fit.';
 $('oem-evidence').replaceChildren(...oemReport.candidates.map(c=>{
  const card=document.createElement('article');card.className='candidate '+(c.verdict==='conflict'?'mismatch':'verify');card.dataset.reference=c.id;
  const title=document.createElement('h3');title.textContent=c.id+' · '+c.spacing+' mm · '+c.thread;
  const badge=document.createElement('strong');badge.className='verdict '+(c.verdict==='conflict'?'mismatch':'verify');badge.textContent={conflict:'× Nominal discrepancy',shortlist:'! Shortlist only — verify physical fit',unresolved:'! Needs evidence'}[c.verdict];
  const note=document.createElement('p');note.className='impact-line';note.textContent='Spacing: '+(c.centre==='consistent'?'nominal within reported interval':c.centre==='conflict'?'nominal outside reported interval':'unknown')+' · Thread: '+c.threadState+' · Tolerance unknown.';
  card.append(title,badge,note);return card;
 }));
 $('oem-download').disabled=!oemChecked;$('oem-status').textContent='';
}
$('oemform').onsubmit=e=>{e.preventDefault();oemReport=E.evaluateOEM(readOEM(),oemOrigin);oemChecked=true;renderOEM();};
for(const id of oemFields)for(const event of ['input','change'])$(id).addEventListener(event,()=>{if(oemChecked){oemChecked=false;oemReport=E.evaluateOEM();renderOEM();}});
$('oem-example').onclick=()=>{oemOrigin='sample';['128','0.3','Caliper','M4','Screw gauge'].forEach((v,i)=>{$(oemFields[i]).value=v;});oemReport=E.evaluateOEM(readOEM(),'sample');oemChecked=true;renderOEM();};
$('oem-reset').onclick=()=>{oemOrigin='self-reported';oemFields.forEach(id=>{$(id).value='';});oemReport=E.evaluateOEM();oemChecked=false;renderOEM();$('oem-spacing').focus();};
$('oem-download').onclick=()=>{if(!oemChecked)return;const url=URL.createObjectURL(new Blob([E.oemReceipt(oemReport)],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='partproof-manufacturer-screen.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);$('oem-status').textContent='Manufacturer screen downloaded.';};
$('device').onchange();
