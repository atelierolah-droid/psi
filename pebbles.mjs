// Portable stimulus generator. No candidate constant enters stimulus generation.
export function random(seed){
  let x=seed>>>0;
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
}
export function generate(seed){
  const u=random(seed), discrete=u()<.5;
  let d=Array.from({length:36},(_,i)=>{
    const t=discrete ? Math.floor(i/6)/5 : u();
    return 12*5**t;
  });
  for(let i=35;i>0;i--){
    let j=Math.floor(u()*(i+1));
    [d[i],d[j]]=[d[j],d[i]];
  }
  return {seed,arm:discrete?'six-level':'continuous',d};
}
export function summarize(d,labels){
  if(d.length!==36||labels.length!==36||labels.some(x=>!Number.isInteger(x)||x<0)
     ||d.some(x=>!Number.isFinite(x)||x<=0))throw Error('invalid partition');
  let groups=new Map();
  d.forEach((v,i)=>{
    const key=labels[i];
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(Math.log(v));
  });
  const centers=[...groups.values()].map(g=>g.reduce((a,b)=>a+b,0)/g.length).sort((a,b)=>a-b);
  const gaps=centers.slice(1).map((v,i)=>v-centers[i]);
  const ratio=gaps.length?Math.exp((centers.at(-1)-centers[0])/gaps.length):null;
  const models={'ψ':1.324717957244746,'4:3':4/3,'√2':Math.SQRT2,'φ':(1+Math.sqrt(5))/2,'5:4':1.25};
  return {centers,gaps,ratio,errors:Object.entries(models).map(([name,value])=>({
    name,value,rms:gaps.length?Math.sqrt(gaps.reduce((s,x)=>s+(x-Math.log(value))**2,0)/gaps.length):null
  }))};
}

export function pilot(seed){
  const trial=generate(seed);
  const span=[4,5,6][Math.floor(random((Math.imul(seed,2246822519) ^ (seed>>>16))>>>0)()*3)];
  const d=trial.d.map(x=>60*span**(Math.log(x/12)/Math.log(5)-1));
  return {...trial,span,d};
}

export function sensitivity(widths,labels,dpr){
  if(!(Number.isFinite(dpr)&&dpr>0))throw Error('invalid pixel ratio');
  function direction(d){
    const s=summarize(d,labels);
    if(s.ratio===null)return null;
    const diff=Math.log(s.ratio)-Math.log(Math.sqrt(1.324717957244746*4/3));
    return Math.abs(diff)<1e-12?0:Math.sign(diff);
  }
  const nominal=direction(widths),rounded=direction(widths.map(x=>Math.round(x*dpr)/dpr));
  return {nominal,rounded,changed:nominal!==rounded};
}
