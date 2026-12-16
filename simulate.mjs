import {generate,summarize} from './pebbles.mjs';
import assert from 'node:assert/strict';
const result={};
for(let i=0;i<10000;i++){
  const seed=Math.imul(i+1,2654435761)>>>0;
  const {arm,d}=generate(seed);
  assert.deepEqual(d,generate(seed).d);
  assert.equal(new Set(d).size,arm==='continuous'?36:6);
  assert(d.every(x=>x>=12&&x<=60));
  assert.equal(summarize(d,d.map(()=>0)).ratio,null);
  assert.throws(()=>summarize(d,[]));
  if(arm!=='continuous')continue;
  for(let k=4;k<=8;k++){
    const labels=d.map(v=>Math.floor(k*Math.log(v/12)/Math.log(5)));
    const a=summarize(d,labels);
    if(a.centers.length!==k)continue;
    const b=summarize(d.map(v=>v*3),labels.map(x=>k-x));
    assert(Math.abs(a.ratio-b.ratio)<1e-12);
    const row=result[k]??={n:0,nearPsi:0,near43:0,both:0};
    const psi=Math.abs(a.ratio/1.324717957244746-1)<=.01;
    const four=Math.abs(a.ratio/(4/3)-1)<=.01;
    row.n++;row.nearPsi+=psi;row.near43+=four;row.both+=psi&&four;
  }
}
assert(Object.values(result).every(r=>r.n>3000));
console.log('SIMULATION',JSON.stringify(result));

const counts={};
for(const span of [4,5,6]){
  const row=counts[span]={eligible:0,nearPsi:0,near43:0,both:0};
  for(let i=0;i<10000;i++){
    const {arm,d}=generate(Math.imul(i+1,2654435761)>>>0);
    if(arm!=='continuous')continue;
    const u=d.map(x=>Math.log(x/12)/Math.log(5));
    const a=summarize(u.map(x=>12*span**x),u.map(x=>Math.floor(6*x)));
    if(a.centers.length!==6)continue;
    row.eligible++;
    const p=Math.abs(a.ratio/1.324717957244746-1)<=.01;
    const q=Math.abs(a.ratio/(4/3)-1)<=.01;
    row.nearPsi+=p;row.near43+=q;row.both+=p&&q;
  }
}
assert.equal(counts[5].nearPsi,result[6].nearPsi);
console.log('SPAN',JSON.stringify(counts));

import {pilot,sensitivity} from './pebbles.mjs';
const arms=new Set();
for(let i=0;i<1000;i++){
  const p=pilot(Math.imul(i,2654435761)>>>0);
  arms.add(p.arm+p.span);
  assert(p.d.every(x=>x>=60/p.span-1e-8 && x<=60+1e-8));
}
assert.equal(arms.size,6);
assert(sensitivity(Array.from({length:36},(_,i)=>i<18?12:15.9),Array.from({length:36},(_,i)=>+(i>=18)),1).changed);
