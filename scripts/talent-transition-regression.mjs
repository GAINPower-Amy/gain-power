import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync('base44/functions/submitTalentTransitionInterest/entry.ts','utf8').replace(/^import .*;\n/gm,'').replace(/^export /gm,'');
let handler, created = [], prior = [], blocked = false, fail = false;
const context = vm.createContext({Response,Date,Set,JSON,console,
 createClientFromRequest:()=>({asServiceRole:{entities:{SiteFeedback:{filter:async()=>{if(fail)throw Error('private detail');return prior;},create:async row=>{created.push(row);return {id:'private-id'};}}}}}),
 enforcePublicAccess:async()=>({allowed:!blocked,status:429}),PUBLIC_DATA_HEADERS:{},
 Deno:{serve:fn=>{handler=fn;}}});
vm.runInContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.None,target:ts.ScriptTarget.ES2022}}).outputText.replace(/^export /gm,''),context);
const valid={name:'Test Person',email:'TEST@example.org',state:'DC',intent:'support',message:'Please help',consent:true,company:'',interests:['Career fairs']};
async function send(input=valid,method='POST',raw){
 return handler(new Request('https://example.org/intake',{method,...(method==='POST'?{body:raw??JSON.stringify(input)}:{})}));
}
for(const intent of ['support','updates','task_force','employer','resource','correction']){
 created=[];const res=await send({...valid,intent,role:'admin',gain_id:'attacker',status:'implemented',page_url:'evil'});
 assert.equal(res.status,200);assert.deepEqual(await res.json(),{success:true});
 assert.equal(created.length,1);assert.equal(created[0].status,'new');assert.equal(created[0].user_email,'test@example.org');
 assert.equal(created[0].gain_id,undefined);assert.equal(created[0].role,undefined);assert.equal(created[0].page_url,'/talent-in-transition');
}
for(const patch of [{consent:false},{email:'invalid'},{state:'ZZ'},{intent:'admin'},{interests:['unknown']},{message:'x'.repeat(2001)},{company:'bot'},{name:''}]){
 created=[];assert.equal((await send({...valid,...patch})).status,400);assert.equal(created.length,0);
}
assert.equal((await send(valid,'GET')).status,405);
assert.equal((await send(valid,'POST','{')).status,400);
assert.equal((await send(valid,'POST','x'.repeat(12001))).status,413);
blocked=true;created=[];assert.equal((await send()).status,429);assert.equal(created.length,0);blocked=false;
prior=[{created_date:new Date().toISOString()}];created=[];assert.equal((await send()).status,200);assert.equal(created.length,0);prior=[];
fail=true;const error=await send();assert.equal(error.status,503);assert.ok(!(await error.text()).includes('private detail'));fail=false;
const data=await import('../src/data/talentTransition.js');
assert.equal(data.STATES.length,56);assert.equal(new Set(data.STATES.map(x=>x.code)).size,56);
const app=fs.readFileSync('src/App.jsx','utf8');assert.ok(app.includes('path="/talent-in-transition"'));assert.ok(app.includes('path="/talent-in-transition/:section"'));
const entity=fs.readFileSync('base44/entities/SiteFeedback.jsonc','utf8');assert.ok(entity.includes('"rls"'));assert.ok(entity.includes('"admin"'));
console.log('Talent in Transition: intake validation, protected-field isolation, rate block, duplicate handling, safe errors, and 56-location coverage passed.');
