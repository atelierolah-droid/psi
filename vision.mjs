export const step=(4/3)/1.324717957244746-1;
export const levels=[.5,1,2,4,8,16].map(k=>k*step);
export function design(random){
 const trials=levels.flatMap((gap,k)=>Array.from({length:16},(_,i)=>{
   const base=160+16*(i%4),side=random()<.5?0:1;
   const heights=[base,base]; heights[side]*=1+gap;
   return {k,base,side,heights};
 }));
 for(let i=95;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [trials[i],trials[j]]=[trials[j],trials[i]];
 }
 return trials;
}
export function tail(hits){
 if(!Number.isInteger(hits)||hits<0||hits>16)throw Error('invalid count');
 let sum=0,c=1;
 for(let k=0;k<=16;k++){if(k>=hits)sum+=c;c=c*(16-k)/(k+1)}
 return sum/65536;
}
export function score(rows){
 if(rows.length!==96)throw Error('incomplete');
 const hits=levels.map((_,k)=>{
  const trials=rows.filter(t=>t.k===k);
  if(trials.length!==16||trials.some(t=>![0,1].includes(t.choice)||![0,1].includes(t.side)))throw Error('invalid response');
  return trials.filter(t=>t.choice===t.side).length;
 });
 const index=hits.findIndex((_,i)=>hits.slice(i).every(x=>x>=12));
 const flagged=rows.some(t=>t.flag);
 return {hits,flagged,index:flagged?null:index,primaryP:flagged?null:tail(hits[1])};
}
