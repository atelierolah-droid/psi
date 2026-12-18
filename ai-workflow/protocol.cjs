// Persistent, deterministic collaboration ledger. No agent launcher or credentials.
const stages=['research','synthesis','review','revision','validation'];
const copy=x=>JSON.parse(JSON.stringify(x));
function init({issueNumber,batchId,roles,mode,objective}){
 if(!Number.isInteger(issueNumber)||!batchId||!objective||!Array.isArray(roles)||roles.length<1||roles.length>6||new Set(roles).size!==roles.length||roles.some(x=>!Number.isInteger(x)||x<1||x>60)||!['sequential','delegated'].includes(mode)) throw Error('invalid batch');
 return {schema:'psi-collaboration-v1',issueNumber,batchId,roles,mode,objective,events:[],stage:0,blocked:null};
}
function apply(state,event){
 const s=copy(state), e=copy(event);
 if(!e.id||typeof e.id!=='string') throw Error('event id required');
 const old=s.events.find(x=>x.id===e.id);
 if(old){if(JSON.stringify(old)!==JSON.stringify(e))throw Error('conflicting replay');return s;}
 if(s.stage===stages.length)throw Error('batch complete');
 if(e.type==='block'){if(!e.reason)throw Error('reason required');s.blocked=e.reason;}
 else if(e.type==='resume'){if(!s.blocked)throw Error('not blocked');s.blocked=null;}
 else {
 if(s.blocked)throw Error('batch blocked');
 if(!s.roles.includes(e.role)||e.stage!==stages[s.stage]||!e.content||typeof e.content!=='string')throw Error('invalid stage or role');
 if(e.type==='message'){
 if(!s.roles.includes(e.to)||e.to===e.role)throw Error('invalid recipient');
 if(e.replyTo&&!s.events.some(x=>x.id===e.replyTo&&x.type==='message'&&x.role===e.to&&x.to===e.role))throw Error('invalid reply');
 }else if(e.type==='artifact'){
 if(!Array.isArray(e.inputs)||e.inputs.some(id=>!s.events.some(x=>x.id===id&&x.type==='artifact')))throw Error('invalid inputs');
 if(s.stage>0&&!e.inputs.some(id=>s.events.some(x=>x.id===id&&x.stage===stages[s.stage-1])))throw Error('missing preceding artifact');
 if(e.stage==='review'&&s.events.some(x=>e.inputs.includes(x.id)&&x.role===e.role))throw Error('self review');
 if(e.stage==='validation'&&e.verdict!=='accepted')throw Error('validation not accepted');
 s.stage++;
 }else throw Error('unknown event');
 }
 s.events.push(e);return s;
}
function restore(snapshot){
 const {events,...base}=snapshot;let s=init(base);
 for(const e of events)s=apply(s,e);
 if(s.stage!==snapshot.stage||s.blocked!==snapshot.blocked||snapshot.schema!==s.schema)throw Error('inconsistent checkpoint');
 return s;
}
module.exports={init,apply,restore,stages};
