const {test}=require('node:test'), a=require('node:assert/strict');
const {init,apply,restore}=require('../ai-workflow/protocol.cjs');
const base=()=>init({issueNumber:4,batchId:'mock',roles:[4,54],mode:'sequential',objective:'mock only'});
const art=(id,stage,role,inputs=[],extra={})=>({id,type:'artifact',stage,role,inputs,content:'mock',...extra});
test('dependencies, review, revision and validation',()=>{let s=base();a.throws(()=>apply(s,art('x','review',54)));s=apply(s,art('a','research',4));s=apply(s,art('b','synthesis',4,['a']));a.throws(()=>apply(s,art('c','review',4,['b'])));s=apply(s,art('c','review',54,['b']));s=apply(s,art('d','revision',4,['c']));s=apply(s,art('e','validation',54,['d'],{verdict:'accepted'}));a.equal(s.stage,5);a.deepEqual(restore(JSON.parse(JSON.stringify(s))),s);});
test('idempotence and conflict',()=>{let e=art('a','research',4),s=apply(base(),e);a.deepEqual(apply(s,e),s);a.throws(()=>apply(s,{...e,content:'changed'}));});
test('messages and replies',()=>{let s=apply(base(),{id:'m',type:'message',stage:'research',role:4,to:54,content:'mock question'});s=apply(s,{id:'n',type:'message',stage:'research',role:54,to:4,replyTo:'m',content:'mock answer'});a.equal(restore(s).events.length,2);});
test('blocked resume and corrupt checkpoint',()=>{let s=apply(base(),{id:'b',type:'block',reason:'mock quota'});a.throws(()=>apply(s,art('a','research',4)));s=apply(restore(s),{id:'r',type:'resume'});a.equal(s.blocked,null);a.throws(()=>restore({...s,stage:3}));});
test('role cap',()=>a.throws(()=>init({...base(),roles:[1,2,3,4,5,6,7]})));
