import assert from 'node:assert/strict';
import {design,score,tail,levels} from './vision.mjs';
import {random} from './pebbles.mjs';
const u=random(16012026);
assert.equal(tail(12),2517/65536);
assert.equal(tail(16),1/65536);
assert.equal(tail(0),1);
const rows=design(u);
assert.throws(()=>score(rows));
for(const [k,g] of levels.entries()){
 const t=rows.filter(x=>x.k===k);
 assert.equal(t.length,16);
 for(const base of [160,176,192,208])assert.equal(t.filter(x=>x.base===base).length,4);
 for(const x of t)assert.equal(x.heights[x.side],x.base*(1+g));
}
for(const t of rows)t.choice=t.side;
assert.equal(score(rows).index,0);
rows[0].flag=true;
assert.equal(score(rows).primaryP,null);
assert.equal(score(rows).index,null);
assert.throws(()=>score(rows.slice(1)));
let primary=0,grid=0,any=0;
for(let i=0;i<10000;i++){
 const r=design(u);
 for(const t of r)t.choice=Number(u()<.5);
 const a=score(r);
 primary+=a.primaryP<=.05;grid+=a.index>=0;any+=a.hits.some(h=>h>=12);
}
console.log('GUESS',JSON.stringify({primary,grid,any}));
assert(primary>290&&primary<490);
