// Photo measurement: scale from a card's long edge, then two hole centres. Runs entirely in the page.
(()=>{
const E=PP,$=id=>document.getElementById(id);
const canvas=$('photo-canvas'),ctx=canvas.getContext('2d');
const steps=['Click one end of the card\u2019s long edge.','Click the other end of the same edge.','Click the centre of the first screw hole.','Click the centre of the second screw hole.'];
let image=null,marks=[],reading=null,simulated=false;

function view(){
 const b=canvas.getBoundingClientRect(),k=Math.min(b.width/canvas.width,b.height/canvas.height)||1;
 return {k,left:b.left+(b.width-canvas.width*k)/2,top:b.top+(b.height-canvas.height*k)/2};
}
function displayScale(){return 1/view().k;}
function setBig(on){$('photo-stage').classList.toggle('big',on);draw();if(on)canvas.focus();}
function draw(){
 if(!image)return;
 ctx.drawImage(image,0,0,canvas.width,canvas.height);
 const s=displayScale(),r=6*s;
 ctx.lineWidth=2.5*s;
 const pair=(a,b,colour)=>{if(!a||!b)return;ctx.strokeStyle=colour;ctx.setLineDash([8*s,6*s]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);};
 pair(marks[0],marks[1],'#7fd3ff');pair(marks[2],marks[3],'#eaff69');
 marks.forEach((m,i)=>{
  const colour=i<2?'#7fd3ff':'#eaff69';
  ctx.strokeStyle='#141a16';ctx.fillStyle=colour;ctx.beginPath();ctx.arc(m.x,m.y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(m.x-r*2,m.y);ctx.lineTo(m.x+r*2,m.y);ctx.moveTo(m.x,m.y-r*2);ctx.lineTo(m.x,m.y+r*2);ctx.strokeStyle=colour;ctx.lineWidth=1.2*s;ctx.stroke();ctx.lineWidth=2.5*s;
 });
}
function update(){
 $('photo-undo').disabled=!marks.length;
 reading=null;$('photo-use').disabled=true;
 const out=$('photo-result');out.className='photo-result';out.textContent='';
 if(!image){$('photo-step').textContent='Choose a photo to start.';return;}
 if(marks.length<4){$('photo-bar-step').textContent=steps[marks.length]+' ('+(marks.length+1)+'/4)';$('photo-step').textContent=(simulated?'SIMULATED PHOTO \u00b7 ':'')+'Step '+(marks.length+1)+' of 4: '+steps[marks.length];draw();return;}
 draw();
 const r=E.photoMeasure({reference:marks.slice(0,2),holes:marks.slice(2),clickPx:Math.max(...marks.map(m=>m.p))*1.5});
 $('photo-step').textContent=(simulated?'SIMULATED PHOTO \u00b7 ':'')+'All four marks placed.';
 if(!r.ok){out.classList.add('bad');out.textContent=r.reason;return;}
 reading=r;out.classList.add('ok');
 out.textContent='Hole spacing \u2248 '+r.spacing+' \u00b1 '+r.error+' mm from the 85.6 mm card edge. Enough to rule out a clearly different size; confirming a 1 mm band still needs a caliper.';
 $('photo-use').disabled=false;
}
function load(src,isSimulated){
 const img=new Image();
 img.onload=()=>{
  const max=2000,k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
  canvas.width=Math.round(img.naturalWidth*k);canvas.height=Math.round(img.naturalHeight*k);
  image=img;marks=[];simulated=isSimulated;$('photo-stage').hidden=false;update();setBig(true);
 };
 img.onerror=()=>{$('photo-step').textContent='This file could not be opened as an image.';};
 img.src=src;
}
$('photo-file').addEventListener('change',e=>{
 const f=e.target.files&&e.target.files[0];if(!f)return;
 const url=URL.createObjectURL(f);load(url,false);
});
canvas.addEventListener('click',e=>{
 if(!image||marks.length>=4)return;
 const v=view(),x=(e.clientX-v.left)/v.k,y=(e.clientY-v.top)/v.k;
 if(x<0||y<0||x>canvas.width||y>canvas.height)return;
 marks.push({x,y,p:Math.max(1,1/v.k)});if(marks.length===4)setBig(false);
 update();
});
$('photo-undo').addEventListener('click',()=>{marks.pop();update();if(marks.length<4)setBig(true);});
$('photo-bar-undo').addEventListener('click',()=>{marks.pop();update();});
$('photo-close').addEventListener('click',()=>setBig(false));
canvas.tabIndex=0;
canvas.addEventListener('keydown',e=>{
 if(e.key==='Escape'){setBig(false);return;}
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(!d||!marks.length)return;e.preventDefault();
 const m=marks[marks.length-1];m.x+=d[0];m.y+=d[1];m.p=1;update();
});
$('photo-use').addEventListener('click',()=>{
 if(!reading)return;
 const origin=simulated?'sample':'self-reported';
 // Same provenance rule as the rest of the bench: a simulation cannot become a self-reported reading.
 const hasSimulation=window.PartProofHandleOrigin()==='sample';
 if(!simulated&&hasSimulation){$('photo-result').className='photo-result bad';$('photo-result').textContent='Reset the simulated example before using a real photo.';return;}
 $('spacing').value=reading.spacing;$('uncertainty').value=reading.error;$('handle-method').value=E.PHOTO_METHOD;
 window.PartProofHandleOrigin(origin);
 for(const id of ['spacing','uncertainty','handle-method'])$(id).dispatchEvent(new Event('input',{bubbles:true}));
 $('photo-result').textContent+=' Copied to the form: add thickness and thread, then run the checks.';
 $('photo-use').disabled=true;$('thickness').focus();
});
$('photo-sample').addEventListener('click',()=>load(samplePhoto(),true));
window.addEventListener('resize',draw);

// A drawn stand-in photo for people without a card at hand: card and handle at the same, known scale.
function samplePhoto(){
 const W=1600,H=1000,px=7.2,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const wood=g.createLinearGradient(0,0,W,H);wood.addColorStop(0,'#c99a63');wood.addColorStop(1,'#a8784a');g.fillStyle=wood;g.fillRect(0,0,W,H);
 g.globalAlpha=.18;g.strokeStyle='#6b4423';for(let y=10;y<H;y+=23){g.lineWidth=1+((y*7)%5);g.beginPath();g.moveTo(0,y);for(let x=0;x<=W;x+=80)g.lineTo(x,y+Math.sin((x+y)/140)*6);g.stroke();}g.globalAlpha=1;
 const holeA=430,holeB=holeA+96*px,hy=330;
 g.fillStyle='#3b2a1c';g.globalAlpha=.25;g.fillRect(holeA-40,hy-118,holeB-holeA+80,150);g.globalAlpha=1;
 g.strokeStyle='#d9dcdf';g.lineWidth=34;g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.moveTo(holeA,hy);g.lineTo(holeA,hy-90);g.lineTo(holeB,hy-90);g.lineTo(holeB,hy);g.stroke();
 g.strokeStyle='#f4f6f7';g.lineWidth=10;g.beginPath();g.moveTo(holeA-8,hy-8);g.lineTo(holeA-8,hy-95);g.lineTo(holeB-8,hy-95);g.stroke();
 for(const x of [holeA,holeB]){g.fillStyle='#8d9196';g.beginPath();g.arc(x,hy,13,0,7);g.fill();g.strokeStyle='#5d6166';g.lineWidth=3;g.beginPath();g.moveTo(x-8,hy);g.lineTo(x+8,hy);g.stroke();}
 const cw=85.6*px,ch=53.98*px,cx=420,cy=520;
 g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=18;g.shadowOffsetY=8;g.fillStyle='#24456b';g.beginPath();g.roundRect(cx,cy,cw,ch,22);g.fill();g.restore();
 g.fillStyle='#e9c46a';g.beginPath();g.roundRect(cx+48,cy+120,64,50,8);g.fill();
 g.fillStyle='rgba(255,255,255,.85)';g.font='600 34px system-ui';g.fillText('STUDENT CARD',cx+48,cy+70);g.font='28px ui-monospace,monospace';g.fillText('0000 0000 0000',cx+48,cy+260);
 g.fillStyle='rgba(20,26,22,.78)';g.fillRect(0,H-44,W,44);g.fillStyle='#eaff69';g.font='600 22px ui-monospace,monospace';g.fillText('SIMULATED PHOTO \u00b7 card 85.6 mm and handle drawn at the same scale',24,H-15);
 return c.toDataURL('image/jpeg',.9);
}
})();
