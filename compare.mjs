import {design,score,levels} from './vision.mjs';
const $=id=>document.getElementById(id),buttons=[$('left'),$('right')],bars=buttons.map(b=>b.querySelector('i'));
let en=navigator.language.startsWith('en'),rows,index=0,busy=true,changed=false;
const t=(ro,english)=>en?english:ro;
function localize(){
 document.documentElement.lang=en?'en':'ro';
 $('lang').textContent=en?'RO':'EN';
 $('title').textContent=t('Care bară este mai lungă?','Which bar is longer?');
 $('info').textContent=t('Alege stânga sau dreapta în fiecare pereche. Dacă nu ești sigur, ghicește. Păstrează distanța, orientarea și zoomul. Vei vedea rezultatul după 96 de alegeri. Participarea este voluntară. Datele rămân local și se pierd la reîncărcare.','Choose left or right for each pair. Guess if unsure. Keep distance, orientation and zoom constant. Results appear after 96 choices. Participation is voluntary. Data stay local and disappear on reload.');
 $('start').textContent=t('Începe','Start');
 $('hint').textContent=t('Atinge o bară sau folosește tastele ← și →.','Tap a bar or use the ← and → keys.');
 buttons[0].querySelector('strong').textContent=t('← Stânga','← Left');
 buttons[1].querySelector('strong').textContent=t('Dreapta →','Right →');
 if(index===96)report();
}
$('lang').onclick=()=>{en=!en;localize()};
function draw(){
 const trial=rows[index];
 bars.forEach((b,i)=>{b.style.height=trial.heights[i]+'px';b.style.visibility='visible'});
 busy=false;
}
$('start').onclick=()=>{
 rows=design(()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296);
 $('intro').hidden=true;$('task').hidden=false;$('lang').hidden=true;
 draw();
};
addEventListener('resize',()=>{if(rows&&index<96)changed=true});
function choose(choice){
 if(busy)return;
 busy=true;
 const trial=rows[index],layout=bars.map(b=>b.getBoundingClientRect().height);
 trial.choice=choice;trial.layout=layout;trial.dpr=devicePixelRatio;
 trial.flag=changed||layout[trial.side]<=layout[1-trial.side]||layout.some((h,i)=>Math.abs(h-trial.heights[i])>.02);
 document.querySelector('progress').value=++index;
 bars.forEach(b=>b.style.visibility='hidden');
 if(index===96)report();else setTimeout(draw,220);
}
buttons.forEach((b,i)=>b.onclick=()=>choose(i));
addEventListener('keydown',e=>{if(!e.repeat&&['ArrowLeft','ArrowRight'].includes(e.key))choose(Number(e.key==='ArrowRight'))});
function report(){
 $('task').hidden=true;$('lang').hidden=false;
 const out=$('result'),a=score(rows);
 out.hidden=false;$('title').textContent=t('Discriminarea lungimilor','Length discrimination');
 const pct=x=>(x*100).toLocaleString(en?'en':'ro',{maximumFractionDigits:3})+'%';
 const limit=a.index===-1?'&gt; '+pct(levels.at(-1)):a.index===0?'≤ '+pct(levels[0]):pct(levels[a.index]);
 out.innerHTML='<table><tr><th>'+t('Diferență','Difference')+'</th><th>'+t('Corecte','Correct')+'</th></tr>'+
 levels.map((v,k)=>'<tr><td>'+pct(v)+(k===1?' · ψ / 4:3':'')+'</td><td>'+a.hits[k]+' / 16</td></tr>').join('')+'</table>'+
 (a.flagged?'<p>'+t('Afișare modificată sau incertă. Pragul și testul sunt suspendate.','Changed or uncertain layout. Threshold and test withheld.')+'</p>':
 '<p>'+t('Prag orientativ la 75%','Descriptive 75% threshold')+' · '+limit+'</p><p>'+t('Diferența relativă dintre ψ și 4:3','Relative difference between ψ and 4:3')+' · '+pct(levels[1])+' · p = '+a.primaryP.toFixed(5)+'</p><p>'+t('Pragul cere cel puțin 12 răspunsuri corecte din 16 la acel nivel și la toate nivelurile superioare. Probabilitatea p este cea de a obține cel puțin scorul observat prin ghicire la nivelul prestabilit.','The threshold requires at least 12 of 16 correct at this and all larger levels. The p-value gives the chance of at least the observed score under guessing at the planned level.')+'</p>')+
 '<p>'+t('Acest test exploratoriu măsoară diferențierea pe ecran. Nu stabilește preferința pentru o proporție. Pixelii, distanța și repetarea testului pot influența rezultatul.','This pilot measures on-screen discrimination. It cannot establish a proportion preference. Pixels, distance and retesting can affect the result.')+'</p><button id="save">Export JSON</button> · <a href="./">'+t('Proiect','Project')+'</a>';
 $('save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify({version:'0.3.4',levels,rows,summary:a})],{type:'application/json'}));
  link.download='visual-comparison.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 };
}
localize();
