'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=name=>JSON.parse(fs.readFileSync(name,'utf8'));
const roster=read('ai-roles.json');
const pilot=read('ai-pilot-status.json');
const current=read('ai-status.json');
const html=fs.readFileSync('index.html','utf8');
const section=html.match(/<section id="ai-orchestrator">[\s\S]*?<\/section>/)?.[0];
assert.ok(section);
const scripts=[...section.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2);
const checkpoint=read('ai-workflow/checkpoint.json');
const waiting={schema:'psi-ai-status-v1',outcome:'waiting',rolesConfigured:60};
const copy=x=>JSON.parse(JSON.stringify(x));
async function render(p=pilot,s=current,fail=false,c=checkpoint){
  const elements=new Map();let destination=null;
  const make=()=>({textContent:'',value:'',children:[],style:{},append(e){this.children.push(e)},replaceChildren(){this.children=[]},click(){}});
  const document={createElement:make,getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)}};
  for(const script of scripts) vm.runInNewContext(script,{document,URL,Blob,window:{location:{assign:u=>destination=u}},fetch:async path=>({ok:!fail,status:503,json:async()=>path==='ai-pilot-status.json'?copy(p):path==='ai-workflow/checkpoint.json'?copy(c):copy(s)}),setInterval:()=>{},setTimeout:()=>{}});
  await new Promise(resolve=>setImmediate(resolve));
  return {el:id=>document.getElementById(id),destination:()=>destination};
}
test('60 unique configured roles, ten per team',()=>{
  assert.equal(roster.roles.length,60);
  assert.equal(new Set(roster.roles.map(x=>x.id)).size,60);
  const teams=new Map();for(const r of roster.roles)teams.set(r.team,(teams.get(r.team)||0)+1);
  assert.equal(teams.size,6);assert.ok([...teams.values()].every(n=>n===10));
});
test('pilot report has six distinct completed roles matching roster, not active after completion',()=>{
  assert.equal(pilot.source,'interactive_chat_session');assert.equal(pilot.agentsStarted,6);assert.equal(pilot.agentsCompleted,6);assert.equal(pilot.activeAgentsAtCompletion,0);
  assert.equal(new Set(pilot.roles.map(r=>r.id)).size,6);
  assert.ok(pilot.roles.every(r=>r.status==='completed'&&roster.roles.some(t=>t.id===r.id&&t.specialty===r.specialty&&t.team===r.team)));
  assert.equal(pilot.paidApiUsed,false);assert.equal(pilot.additionalCreditsPurchased,false);
});
test('pilot mathematical evidence is internally consistent',()=>{
  const n=pilot.numericChecks;assert.ok(Math.abs(n.psi**3-n.psi-1)<1e-14);
  assert.ok(Math.abs(n.difference-(4/3-n.psi))<1e-14);
  assert.ok(Math.abs((4/3)**3-4/3-1-1/27)<1e-14);
});
test('UI separates manual pilot from inline automation report',async()=>{
  const inline={...current,executionSource:'manual_trigger_inline',rolesExecuted:1,independentAgentsCompleted:0,outcome:'completed'};
  const r=await render(pilot,inline);
  assert.equal(r.el('psi-pilot-roles').children.length,6);
  assert.match(r.el('psi-pilot-run').textContent,/6\/6.*0 agenți activi/);
  assert.match(r.el('psi-run').textContent,/Declanșată la cerere în conversație/);
  assert.match(r.el('psi-run').textContent,/0 subagenți independenți/);
});
test('waiting and background source are not conflated',async()=>{
  let r=await render(pilot,waiting);assert.match(r.el('psi-run').textContent,/Nicio execuție/);
  r=await render(pilot,{...current,executionSource:'scheduled_background',scheduledBackgroundValidated:true});
  assert.match(r.el('psi-run').textContent,/Execuție programată în fundal/);
});
test('rejects invalid counts, repeated roles and invalid report without fake progress',async()=>{
  for(const p of [{...pilot,agentsCompleted:7},{...pilot,roles:[pilot.roles[0],...pilot.roles.slice(0,5)]}]){
    const r=await render(p,waiting);assert.equal(r.el('psi-pilot-roles').children.length,0);assert.match(r.el('psi-pilot-run').textContent,/invalid/);
  }
  const r=await render(pilot,{...current,rolesExecuted:7});assert.match(r.el('psi-run').textContent,/invalid/);
});
test('empty or too long task does not navigate; valid task is encoded for owner GitHub issue confirmation',async()=>{
  const r=await render();r.el('psi-task').value='';r.el('psi-submit').onclick();assert.equal(r.destination(),null);
  r.el('psi-task').value='x'.repeat(4001);r.el('psi-submit').onclick();assert.equal(r.destination(),null);
  const objective='ψ & 4:3? #test';r.el('psi-task').value=objective;r.el('psi-submit').onclick();const u=new URL(r.destination());
  assert.equal(u.origin,'https://github.com');assert.equal(u.pathname,'/atelierolah-droid/psi/issues/new');assert.equal(u.searchParams.get('title'),'[PSI-AI] '+objective);assert.ok(u.searchParams.get('body').includes(objective));
  assert.match(r.el('psi-status').textContent,/Nu s-a lansat/);
});
test('HTTP failure is reported rather than displaying fabricated agents',async()=>{
  const r=await render(pilot,current,true);assert.equal(r.el('psi-pilot-roles').children.length,0);assert.match(r.el('psi-pilot-run').textContent,/indisponibil/);assert.match(r.el('psi-run').textContent,/nu este disponibil/);
});

test('checkpoint valid, stale, future, malformed and HTTP failure',async()=>{
 const fresh={...checkpoint,recordedAtUtc:new Date().toISOString()};
 let r=await render(pilot,current,false,fresh);
 assert.match(r.el('psi-checkpoint').textContent,/Agenți activi acum: neconfirmați/);
 assert.match(r.el('psi-checkpoint').textContent,/#5: în așteptare/);
 r=await render(pilot,current,false,{...fresh,recordedAtUtc:new Date(Date.now()-10800000).toISOString()});
 assert.match(r.el('psi-checkpoint').textContent,/mai vechi de două ore/);
 for(const c of [{...fresh,recordedAtUtc:new Date(Date.now()+3600000).toISOString()},{...fresh,schema:'invalid'},{...fresh,limits:{rolesConfigured:60,maxAgentsPerBatch:7}}]){
  r=await render(pilot,current,false,c);assert.match(r.el('psi-checkpoint').textContent,/indisponibil sau invalid/);
 }
 r=await render(pilot,current,true,fresh);assert.match(r.el('psi-checkpoint').textContent,/indisponibil sau invalid/);
});
