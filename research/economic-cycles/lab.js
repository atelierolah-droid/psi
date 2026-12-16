const $=id=>document.getElementById(id);
const [data,r,h,w]=await Promise.all(['data/fixed.json','results/baseline.json','ECONOMIC_HYPOTHESES.json','results/wave.json'].map(async path=>{
 const res=await fetch(path);if(!res.ok)throw Error(path);return res.json()
})).catch(e=>{$('lab').textContent='Date indisponibile / Data unavailable';throw e});
let en=location.search.includes('en'),idx=152,mode='series',key='ψ';
const t=(a,b)=>en?b:a, fmt=(a,n=3)=>a.toLocaleString(en?'en-US':'ro-RO',{maximumFractionDigits:n});
const month=i=>data[i][0].slice(0,7),value=i=>data[i][1],ratio=(a,b)=>fmt(Math.max(a,b)/Math.min(a,b));
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const options=(a,v)=>a.map(([k,label])=>'<option value="'+k+'" '+(k===v?'selected':'')+'>'+label+'</option>').join('');
const metrics=()=>t(['Durate','Amplitudini','Creștere / scădere'],['Durations','Amplitudes','Rise / fall']);
function render(){
 document.documentElement.lang=en?'en':'ro';$('lang').textContent=en?'RO':'EN';
 $('lab').innerHTML='<small>'+t('ROMÂNIA · MARTIE 2006 – NOIEMBRIE 2026','ROMANIA · MARCH 2006 – NOVEMBER 2026')+'</small><p>'+t('În 13,55% dintre simulări, căutarea în toate lunile a dat o apropiere de ψ cel puțin la fel de bună. Datele nu susțin un rol special pentru ψ.','In 13.55% of simulations, searching all months yielded an equally close or closer match to ψ. The data do not support a special role for ψ.')+'</p>'+
 '<section><div class="row"><h2>'+t('Stres economic','Economic stress')+'</h2><select id="mode" aria-label="View">'+options([['series',t('Seria lunară','Monthly series')],['wave','Wavelet'],['overlay',t('Cicluri suprapuse','Overlaid cycles')],['spectrum',t('Spectru','Spectrum')]],mode)+'</select></div><canvas id="chart" aria-label="Economic stress"></canvas><output id="read"></output><input type="range" min="0" max="248" value="'+idx+'" id="month" aria-label="Month"><small id="legend"></small></section>'+
 '<section><h2>'+t('Cât de rară este potrivirea?','How rare is the match?')+'</h2><select id="target" aria-label="Constant">'+options(Object.entries(r.targets).map(([k,a])=>[k,k+' · '+fmt(a.q,7)]),key)+'</select><p id="pair"></p><canvas id="distribution" aria-label="Ratio histogram"></canvas><small>'+t('Perechi între 1 și 2, intervale de 0,02. Linia indică ținta când este vizibilă.','Pairs between 1 and 2, bin width 0.02. The line marks targets in range.')+'</small><div id="mc"></div></section>'+
 '<section><h2>'+t('Între două maxime','Between two peaks')+'</h2><p>'+t('Maxime stricte pe ±6 luni. Amplitudinea este creșterea în puncte de la minim la al doilea maxim. Raporturile compară valoarea mai mare cu cea mai mică din două cicluri succesive.','Strict peaks within ±6 months. Amplitude is the point rise from the trough to the second peak. Ratios divide the larger by the smaller across successive cycles.')+'</p>'+
 table([t('Interval','Interval'),t('Minim','Low'),t('Luni','Months'),'Δ',t('Raport luni','Time ratio'),t('Raport Δ','Δ ratio')],r.cycles.map((a,i,c)=>[month(a.start)+' → '+month(a.end),month(a.trough),a.months,fmt(a.amplitude,2),i?ratio(a.months,c[i-1].months):'—',i?ratio(a.amplitude,c[i-1].amplitude):'—']))+
 '<p>'+t('Numărul ciclurilor depinde de fereastra aleasă.','Cycle counts depend on the window.')+' '+Object.entries(r.windows).map(([w,n])=>'±'+w+' → '+n).join(' · ')+'</p>'+
 table([t('Test pentru ψ','Test for ψ'),'p','Bonferroni'],r.cycleTests.map((a,i)=>[metrics()[i],fmt(a.p,4),fmt(a.adjusted)]))+'</section>'+
 '<section><h2>'+t('Ipoteze și limite','Hypotheses and limits')+'</h2><p>'+t('Analiză exploratorie pe date revizuite, 11 indicatori. Raporturile nivelurilor depind de originea scalei. Simulările păstrează spectrul seriei transformate, fără a conserva exact regimurile sau volatilitatea. Nu există validare predictivă.','Exploratory analysis of 11 revised indicators. Level ratios depend on the scale origin. Simulations retain the transformed spectrum without exactly preserving regimes or volatility. No predictive validation.')+'</p>'+
 h.map(a=>'<details><summary>'+a.id+' · '+(en?a.en:a.status)+'</summary><p>'+(en?a.question:a.claim)+'</p></details>').join('')+'</section>';
 $('mode').onchange=e=>{mode=e.target.value;plot()};
 $('month').oninput=e=>{idx=+e.target.value;plot()};
 $('chart').onclick=e=>{if(mode==='series'||mode==='wave'){idx=Math.min(248,Math.max(0,Math.round((e.offsetX-36)/($('chart').clientWidth-50)*248)));$('month').value=idx;plot()}};
 $('target').onchange=e=>{key=e.target.value;match()};plot();match();
}
function frame(id){
 const el=$(id),w=el.clientWidth,H=el.clientHeight,d=devicePixelRatio;
 el.width=w*d;el.height=H*d;const c=el.getContext('2d');c.scale(d,d);
 const X=u=>36+u*(w-50),Y=v=>H-24-v*(H-44);
 c.font='11px system-ui';c.fillStyle='#504b43';
 return {c,X,Y,H};
}
function plot(){
 const {c,X,Y,H}=frame('chart'),spec=mode==='spectrum';
 $('month').hidden=!['series','wave'].includes(mode);
 if(mode==='wave'){
  const a=w.summary,dy=(H-44)/25,dx=(X(1)-36)/249;
  for(let k=0;k<25;k++){
   const y=20+k*dy;
   w.power[k].forEach((v,i)=>{
    const z=Math.min(1,v/a.critical95);
    c.fillStyle=v===null?'#e1dfd8':'hsl('+(172-148*z)+' 52% '+(96-64*Math.sqrt(z))+'%)';
    c.fillRect(36+i*dx,y,dx+.5,dy+.5)
   });
   if(k%4===0){c.fillStyle='#504b43';c.fillText(fmt(w.periods[k],1),4,y+9)}
  }
  c.fillStyle='#362710';c.fillRect(36+(idx+.5)*dx,18,1,H-40);
  c.textAlign='center';for(let i=0;i<5;i++)c.fillText(month(i*62).slice(0,4),X(i/4)-(i===4?6:0),H-6);
  const levels=w.power.map(row=>row[idx]??-1),best=Math.max(...levels);
  $('read').textContent=month(idx)+' · '+(best<0?t('Margine exclusă','Excluded edge'):fmt(w.periods[levels.indexOf(best)],1)+t(' luni · putere ',' months · power ')+fmt(best));
  $('legend').textContent=t('Vertical · perioadă în luni. Gri · margini excluse. Mai închis · putere relativă mai mare. Maxim global ','Vertical · period in months. Grey · excluded edges. Darker · higher relative power. Global maximum ')+month(a.month)+' / '+fmt(a.peakPeriod,1)+t(' luni',' months')+' · p = '+fmt(a.p,5)+t(' (10.000 simulări AR(1)). Testul nu identifică ψ.',' (10,000 AR(1) simulations). This does not identify ψ.');
  return;
 }
 for(let i=0;i<=4;i++){c.fillText(String(i*(spec?7:25)),6,Y(i/4)+4);c.fillStyle='#e7e2d9';c.fillRect(36,Y(i/4),X(1)-36,1);c.fillStyle='#504b43'}
 const line=(start,end,color)=>{c.strokeStyle=color;c.lineWidth=1.8;c.beginPath();for(let i=start;i<=end;i++)c.lineTo(X((i-start)/(end-start)),Y(value(i)/100));c.stroke()};
 if(mode==='series'){
  line(0,248,'#236354');
  for(const [ids,color] of [[r.highs,'#af5a1c'],[r.lows,'#356ca5']])for(const i of ids){c.fillStyle=color;c.beginPath();c.arc(X(i/248),Y(value(i)/100),3.7,0,Math.PI*2);c.fill()}
  c.fillStyle='#362710';c.fillRect(X(idx/248),18,1,H-40);
  $('read').textContent=month(idx)+' · '+fmt(value(idx),4);
  $('legend').textContent=t('Portocaliu · maxime. Albastru · minime. Selectează o lună pe grafic.','Orange · peaks. Blue · troughs. Select a month on the chart.');
 }else if(!spec){
  r.cycles.forEach((v,i)=>line(v.start,v.end,'hsla('+(18+i*31)+',48%,35%,.68)'));
  $('read').textContent=t('Timp normalizat între maxime','Normalized peak-to-peak time');
  $('legend').textContent=t('Aceleași scoruri, durate aduse la 100%.','Original scores, durations scaled to 100%.');
 }else{
  c.fillStyle='#94612f';for(const [m,p] of r.spectrum)c.fillRect(X(m/83)-3,Y(p/28),6,Y(0)-Y(p/28));
  $('read').textContent=t('Perioade în luni · putere spectrală','Periods in months · spectral power');
  $('legend').textContent=t('Cele mai puternice opt maxime spectrale. Fereastră Hann, tendință liniară eliminată. Descriptiv. ','Eight strongest spectral peaks. Hann window, linear trend removed. Descriptive only. ')+r.spectrum.map(x=>fmt(x[0],1)).join(' · ');
 }
 c.fillStyle='#504b43';c.textAlign='center';for(let i=0;i<5;i++)c.fillText(spec?fmt(83*i/4,1):mode==='series'?month(i*62).slice(0,4):i*25+'%',X(i/4)-(i===4?6:0),H-6);
}
function match(){
 const a=r.targets[key];
 $('pair').textContent=month(a.i)+' ↔ '+month(a.j)+' · '+fmt(a.ratio,9)+' · '+t('abatere ','error ')+fmt(a.error*100,7)+'%';
 $('mc').innerHTML='<p>'+t('Perechi la ±0,1%','Pairs within ±0.1%')+' · '+a.hits001+' / 30 876</p>'+table([t('Model','Model'),t('Potriviri','Matches'),'p','Bonferroni'],['grid','logit','log'].map(m=>[m,a[m].hits+' / 10 000',fmt(a[m].p,4),fmt(a[m].adjusted,4)]))+'<p>'+t('Fiecare simulare caută în toate perechile. Corecție pentru 19 ținte. Modelul grid respectă treptele scorului. Modelele continue pot exagera semnificația raporturilor exacte. R1–R8 sunt controale aleatorii.','Each simulation searches all pairs. Adjustment for 19 targets. Grid respects score spacing. Continuous models can overstate exact matches. R1–R8 are random controls.')+'</p>';
 const {c,X,Y,H}=frame('distribution'),peak=Math.max(...r.histogram);
 c.fillText(peak,3,Y(1)+4);c.fillStyle='#609183';r.histogram.forEach((v,i)=>c.fillRect(X(i/50),Y(v/peak),(X(1)-36)/50-1,Y(0)-Y(v/peak)));
 c.fillStyle='#793e12';if(a.q<=2)c.fillRect(X(a.q-1),8,2,H-30);
 for(let i=0;i<=4;i++)c.fillText(fmt(1+i/4,2),X(i/4)-6,H-6);
}
$('lang').onclick=()=>{en=!en;render()};
addEventListener('resize',()=>{plot();match()});
function save(ext,content){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:ext==='csv'?'text/csv':'application/json'}));a.download='economic-cycles.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('csv').onclick=()=>save('csv','date,fixed,fixedCount\n'+data.map(v=>v.join(',')).join('\n'));
$('json').onclick=()=>save('json',JSON.stringify({data,wavelet:w,results:r,hypotheses:h},null,2));
render();
