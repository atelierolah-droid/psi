import {pilot,summarize,sensitivity} from './pebbles.mjs';
const $=id=>document.getElementById(id);
let en=navigator.language.startsWith('en'),active=0,labels=Array(36).fill(null),locked=false;
const t=(ro,english)=>en?english:ro;
const trial=pilot(crypto.getRandomValues(new Uint32Array(1))[0]);
let geometry;
const letter=i=>i<26?String.fromCharCode(65+i):'A'+letter(i-26);
function render(){
  document.documentElement.lang=en?'en':'ro';
  $('lang').textContent=en?'RO':'EN';
  $('title').textContent=t('Grupează după mărime','Group by size');
  $('help').textContent=t('Alege o grupă și atinge formele care ți se par de aceeași mărime. Creează câte grupe dorești. Pentru a muta o formă, alege altă grupă și atinge forma. Atinge din nou pentru a o scoate.','Select a group and tap shapes that look the same size. Make as many groups as you wish. To move a shape, select a different group and tap it. Tap again to remove it.');
  $('local').textContent=t('Exercițiu voluntar. Datele rămân în această pagină și se pierd la reîncărcare.','Voluntary exercise. Data stay on this page and disappear on reload.');
  $('add').textContent=t('+ Grupă','+ Group');
  $('clear').textContent=t('Deselectează grupa','Clear group');
  $('done').textContent=t('Încheie','Finish');
  const used=new Set(labels.filter(v=>v!==null));
  $('tabs').replaceChildren();
  for(let i of [...new Set([...used,active])].sort((a,b)=>a-b)){
    const b=document.createElement('button');b.textContent=letter(i);
    b.setAttribute('aria-pressed',String(i===active));b.onclick=()=>{active=i;render();$('tabs').querySelector('[aria-pressed=true]').focus()};$('tabs').append(b);
  }
  $('add').disabled=!used.has(active)||used.size>=36;
  $('clear').disabled=!used.has(active);
  const remaining=labels.filter(v=>v===null).length;
  $('done').disabled=remaining>0;
  $('status').classList.toggle('pending',remaining>0);
  $('status').textContent=remaining?t('Fără grupă · ','Unassigned · ')+remaining+t(' din 36',' of 36'):t('Toate formele sunt grupate.','All shapes assigned.');
  trial.d.forEach((v,i)=>{
    const b=$('grid').children[i];
    b.classList.toggle('unassigned',labels[i]===null);
    b.lastChild.textContent=labels[i]===null?'':letter(labels[i]);
    b.setAttribute('aria-label',t('Formă ','Shape ')+(i+1)+' '+(b.lastChild.textContent||t('fără grupă','unassigned')));
    b.setAttribute('aria-pressed',String(labels[i]===active));
  });
  if(locked)report();
}
trial.d.forEach((v,i)=>{
  const b=document.createElement('button'),stone=document.createElement('i');
  stone.style.width=stone.style.height=v+'px';
  b.append(stone,document.createElement('b'));$('grid').append(b);
  b.onclick=()=>{if(!locked){labels[i]=labels[i]===active?null:active;render()}};
});
$('lang').onclick=()=>{en=!en;render()};
$('add').onclick=()=>{active=0;while(labels.includes(active))active++;render();$('tabs').querySelector('[aria-pressed=true]').focus()};
$('clear').onclick=()=>{labels=labels.map(i=>i===active?null:i);render()};
$('done').onclick=()=>{if(!labels.includes(null)){geometry={layoutCSS:[...document.querySelectorAll('#grid i')].map(e=>e.getBoundingClientRect().width),dpr:devicePixelRatio};locked=true;report();$('report').scrollIntoView()}};
function report(){
  $('tools').hidden=$('grid').hidden=$('help').hidden=true;
  $('title').textContent=t('Rezultatul grupării','Grouping results');
  const s=summarize(trial.d,labels),out=$('report');out.hidden=false;
  const rounding=sensitivity(trial.d,labels,geometry.dpr);
  const fmt=x=>x.toLocaleString(en?'en':'ro',{maximumFractionDigits:5});
  out.innerHTML='<p>'+t('Grupe','Groups')+' · '+s.centers.length+' / '+t('Stimul','Stimulus')+' · '+trial.arm+' · '+trial.span+':1</p>'+
    (s.ratio===null?t('O singură grupă nu permite estimarea unui raport.','One group gives no ratio.'):
    '<h2>'+t('Raport mediu geometric','Geometric mean ratio')+' · '+fmt(s.ratio)+'</h2><p>'+t('Rapoarte între centre consecutive','Adjacent center ratios')+' · '+s.gaps.map(x=>fmt(Math.exp(x))).join(' / ')+'</p><table><tr><th>'+t('Model','Model')+'</th><th>'+t('Raport','Ratio')+'</th><th>RMS (log)</th></tr>'+s.errors.map(x=>'<tr><td>'+x.name+'</td><td>'+fmt(x.value)+'</td><td>'+fmt(x.rms)+'</td></tr>').join('')+'</table>')+
    (s.gaps.length?'<p>'+t('Dispersia distanțelor (σ log)','Gap dispersion (log SD)')+' · '+fmt(Math.sqrt(s.gaps.reduce((q,x)=>q+(x-Math.log(s.ratio))**2,0)/s.gaps.length))+'</p>':'')+
    (s.ratio!==null?'<p><strong>'+t('Test de rotunjire','Rounding check')+'</strong> · '+(rounding.changed?t('Clasamentul ψ și 4:3 se schimbă la rotunjirea simulată. Rezultat neconcludent.','Simulated rounding changes the ranking of ψ and 4:3. Inconclusive.'):t('Clasament stabil în acest scenariu. Precizia perceptivă rămâne necunoscută.','Ranking unchanged in this scenario. Perceptual precision remains unknown.'))+'</p>':'')+
    '<p>'+t('Eroarea RMS compară distanțele logaritmice dintre centrele geometrice ordonate cu fiecare model. Plaja și numărul grupelor pot determina media. O sesiune nu validează o constantă perceptivă sau fizică.','RMS compares log gaps between sorted geometric centers with each model. Range and group count can determine the mean. One session cannot establish a perceptual or physical constant.')+'</p>'+
    '<div class="bar"><button id="export">Export JSON</button><button id="again">'+t('Reia','Restart')+'</button><a href="./">'+t('Proiect','Project')+'</a></div>';
  $('again').onclick=()=>location.reload();
  $('export').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'0.3.3',geometry,rounding,unit:'CSS px',...trial,labels,...s},null,2)],{type:'application/json'}));
    a.download='grouping-'+trial.seed+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
}
render();
