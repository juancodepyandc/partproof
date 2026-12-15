const E=PP,$=id=>document.getElementById(id);
let c=E.cases[0], index=0, measurements={};
try{const data=JSON.parse(localStorage.getItem('partproof-evidence-v1')||'{}');if(data&&typeof data==='object')measurements=data;}catch{}
const key=()=>c.id+'-'+index;
const current=()=>E.withEvidence(c,c.stock[index],measurements[key()]);
function persist(){try{localStorage.setItem('partproof-evidence-v1',JSON.stringify(measurements));}catch{}}

$('device').replaceChildren(new Option('Drawer handle · Screw spacing','handle'),...E.cases.map((d,i)=>new Option(d.name+' · '+d.subtitle,i)));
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
 const handle=$('device').value==='handle';$('handles').hidden=!handle;$('legacy').hidden=handle;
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

let handle=E.compareHandle();
function renderHandles(){
 const intro=handle.kind==='sample'?'Simulated input: ':handle.spacing===null?'No drawer measurement recorded. ':'Self-reported measurement: ';
 $('handle-result').textContent=intro+(handle.spacing===null?'No recommendation without evidence.':handle.spacing+' mm between screw centres.');
 $('handle-evidence').replaceChildren(...handle.candidates.map((q,i)=>{
  const row=document.createElement('tr');const result=q.verdict==='pass'?'Same nominal spacing':q.verdict==='fail'?q.delta+' mm difference':'Not evaluated';
  for(const [j,value] of ['Spare '+('AB'[i]),q.mm+' mm',result].entries()){
   const cell=document.createElement('td');cell.textContent=value;if(j===2)cell.className=q.verdict;row.append(cell);
  }return row;
 }));
 $('handle-download').textContent='';
}
$('handleform').onsubmit=e=>{e.preventDefault();handle=E.compareHandle($('spacing').value);renderHandles();};
$('spacing').oninput=()=>{if(handle.spacing!==null){handle=E.compareHandle();renderHandles();}};
$('sample-spacing').onclick=()=>{$('spacing').value='';handle=E.compareHandle(96,'sample');renderHandles();};
$('reset-spacing').onclick=()=>{$('spacing').value='';handle=E.compareHandle();renderHandles();$('spacing').focus();};
$('save-handle').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([E.handleReceipt(handle)],{type:'text/plain;charset=utf-8'}));
 a.href=url;a.download='partproof-handle-receipt.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 $('handle-download').textContent='Handle receipt downloaded.';
};
$('device').onchange();
