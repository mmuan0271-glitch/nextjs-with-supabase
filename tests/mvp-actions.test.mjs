// Run: node --test tests/mvp-actions.test.mjs
// Actual TypeScript actions/repositories with synthetic SDK boundaries; no network.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
const root=fileURLToPath(new URL('..',import.meta.url));
const userA='10000000-0000-4000-8000-000000000001';
const userB='10000000-0000-4000-8000-000000000002';
const documentId='20000000-0000-4000-8000-000000000001';
const resourceId='30000000-0000-4000-8000-000000000001';
const matchingAgreementVersion='connectphl-high-school-2026-11-16-v1';
function harness({demo=false,userId=userA,dbError=null,age=15,grade=10,agreementVersion='test',matchingSchema=false}={}){
 const calls=[],reads=[];let serverClients=0;
 const row={user_id:userId,age,grade_level:grade,zip_code:'19104'};
 const client={auth:{
  getUser:async()=>({data:{user:{id:userId,user_metadata:{role:'admin'}}},error:null}),
  getSession:async()=>({data:{session:{access_token:'verified-test-token'}},error:null}),
 },rpc:async(name,args)=>{calls.push({name,args});return {data:name==='complete_onboarding'||name==='update_profile'?row:resourceId,error:dbError};},
 from:table=>{
  let fields;
  const query={
   select:columns=>{fields=columns;reads.push({table,columns});return query;},
   eq:()=>query,lte:()=>query,
   maybeSingle:async()=>{
    if(table==='profiles'){
     if(fields.includes('goal')&&!matchingSchema)return {data:null,error:{code:'42703'}};
     return {data:fields.includes('goal')?{goal:null,gpa:null}:row,error:null};
    }
    assert.equal(table,'consent_documents');
    return {data:{id:documentId,version:agreementVersion,title:'Synthetic agreement',body:'Synthetic published agreement for automated tests only.',published_at:'2020-01-01T00:00:00Z',current_for_onboarding:true},error:null};
   },
   then:resolve=>{assert.equal(table,'profile_interests');resolve({data:[],error:null});},
  };
  return query;
 }};
 const cache=new Map();
 function load(file){
  file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;
  const fixtureModule={exports:{}};cache.set(file,fixtureModule);
  const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const requireTest=name=>{
   if(name==='server-only')return {};
   if(name==='next/cache')return {revalidatePath:()=>calls.push({name:'revalidate'})};
   if(name==='@/lib/main-app-demo')return {IS_MAIN_APP_TERMS_DEMO:demo};
   if(name==='@/lib/supabase/server')return {createClient:async()=>{serverClients++;return client;}};
   if(name==='@supabase/supabase-js')return {createClient:(_url,_key,options)=>{calls.push({name:'pin',token:options.accessToken()});return client;}};
   if(name.endsWith('/supabase/config'))return {requireSupabaseConfig:()=>({url:'http://example.invalid',key:'synthetic-public-key'})};
   const next=name.startsWith('@/')?path.join(root,name.slice(2)):name.startsWith('.')?path.resolve(path.dirname(file),name):null;
   if(next)return load(next+'.ts');
   throw new Error('Unexpected dependency: '+name);
  };
  new Function('require','module','exports',js)(requireTest,fixtureModule,fixtureModule.exports);return fixtureModule.exports;
 }
 return {api:load(path.join(root,'lib/mvp/actions.ts')),profiles:load(path.join(root,'lib/profiles/repository.ts')),client,calls,reads,get serverClients(){return serverClients;}};
}
function profileForm(){const form=new FormData();for(const [key,value]of Object.entries({age:'15',gradeLevel:'10',zipCode:'19104',agreementId:documentId,acceptSensitiveTerms:'on'}))form.set(key,value);return form;}

test('Preview mode blocks account actions before creating a Supabase client',async()=>{
 const h=harness({demo:true});const result=await h.api.saveProfileAction(userA,'create',profileForm());assert.equal(result.ok,false);assert.equal(h.serverClients,0);assert.deepEqual(h.calls,[]);
});
test('A stale profile form cannot write after another account signs in',async()=>{
 const h=harness({userId:userB});const result=await h.api.saveProfileAction(userA,'create',profileForm());assert.equal(result.ok,false);assert.match(result.message,/account has changed/);assert.deepEqual(h.calls,[]);
});
test('Profile writes use the verified actor and ignore submitted ownership fields',async()=>{
 const h=harness();const form=profileForm();form.set('user_id',userB);form.set('role','admin');const result=await h.api.saveProfileAction(userA,'create',form);assert.equal(result.ok,true);
 const call=h.calls.find(c=>c.name==='complete_onboarding');assert.ok(call);assert.ok(!Object.keys(call.args).some(key=>/user|role|owner/.test(key)));assert.equal(call.args.p_accept_sensitive_terms,true);
 assert.equal(await h.calls.find(c=>c.name==='pin').token,'verified-test-token');
});
test('Unchecked consent never reaches a profile RPC',async()=>{
 const h=harness();const form=profileForm();form.delete('acceptSensitiveTerms');const result=await h.api.saveProfileAction(userA,'create',form);assert.equal(result.ok,false);assert.ok(!h.calls.some(c=>c.name==='complete_onboarding'));
});
test('Core profiles load when optional matching columns are missing',async()=>{
 const oldAgreement=harness({age:12,grade:8});
 const legacy=await oldAgreement.profiles.loadSmartProfile(oldAgreement.client);
 assert.deepEqual(legacy.profile,{userId:userA,age:12,gradeLevel:8,zipCode:'19104'});
 assert.equal(legacy.preferences,null);
 assert.ok(!oldAgreement.reads.some(read=>read.columns.includes('goal')));

 const pendingMigration=harness({agreementVersion:matchingAgreementVersion});
 const student=await pendingMigration.profiles.loadSmartProfile(pendingMigration.client);
 assert.equal(student.profile.age,15);
 assert.equal(student.preferences,null);
 assert.ok(pendingMigration.reads.some(read=>read.columns.includes('goal')));

 const ready=harness({agreementVersion:matchingAgreementVersion,matchingSchema:true});
 assert.deepEqual((await ready.profiles.loadSmartProfile(ready.client)).preferences,{gpa:null,goal:null,interestIds:[]});
});
test('Only existing legacy profiles can save outside the high-school range',async()=>{
 const form=profileForm();form.set('age','12');form.set('gradeLevel','8');
 const legacy=harness({age:12,grade:8});
 assert.equal((await legacy.api.saveProfileAction(userA,'update',form)).ok,true);
 assert.ok(legacy.calls.some(call=>call.name==='update_profile'));

 const newer=harness();
 for(const mode of ['create','update']){
  assert.equal((await newer.api.saveProfileAction(userA,mode,form)).ok,false);
 }
 assert.ok(!newer.calls.some(call=>call.name==='complete_onboarding'||call.name==='update_profile'));

 const needsGuardian=harness({age:12,grade:8,dbError:{code:'42501',message:'Verified guardian approval required'}});
 const denied=await needsGuardian.api.saveProfileAction(userA,'update',form);
 assert.equal(denied.ok,false);
 assert.match(denied.message,/guardian approval/);
});
test('Matching writes require the updated agreement and migrated schema',async()=>{
 const form=new FormData();form.set('agreementId',documentId);form.set('acceptSensitiveTerms','on');
 for(const release of [harness({matchingSchema:true}),harness({agreementVersion:matchingAgreementVersion})]){
  assert.equal((await release.api.saveMatchingPreferencesAction(userA,form)).ok,false);
  assert.ok(!release.calls.some(call=>call.name==='save_matching_preferences'));
 }
});
test('A stale group action cannot join under a different account',async()=>{
 const h=harness({userId:userB});const result=await h.api.groupAction(userA,resourceId,'join',new FormData());assert.equal(result.ok,false);assert.deepEqual(h.calls,[]);
});
test('Student metadata cannot grant moderator authority or fake successful moderation',async()=>{
 const h=harness({dbError:{code:'42501',message:'Trusted moderator access required'}});const result=await h.api.moderationAction(userA,'group',resourceId,'approved',new FormData());assert.equal(result.ok,false);assert.ok(!h.calls.some(c=>c.name==='revalidate'));
});
test('Invalid and oversized calendar payloads never reach the save RPC',async()=>{
 for(const value of ['{bad json}',JSON.stringify(['7:16']),JSON.stringify({user_id:userB}),JSON.stringify(Array(106).fill('1:16'))]){
  const h=harness(),form=new FormData();form.set('slots',value);const result=await h.api.saveAvailabilityAction(userA,form);assert.equal(result.ok,false);assert.ok(!h.calls.some(c=>c.name==='replace_availability'));
 }
});
test('Calendar writes pin the verified token and send no user-selected owner',async()=>{
 const h=harness(),form=new FormData();form.set('slots','["1:16","1:16","1:17"]');form.set('user_id',userB);const result=await h.api.saveAvailabilityAction(userA,form);assert.equal(result.ok,true);assert.deepEqual(h.calls.find(c=>c.name==='replace_availability').args,{p_slots:['1:16','1:17']});assert.equal(await h.calls.find(c=>c.name==='pin').token,'verified-test-token');
});
test('Consent withdrawal requires its separate confirmation checkbox',async()=>{
 const h=harness();const result=await h.api.withdrawProfileAction(userA,new FormData());assert.equal(result.ok,false);assert.equal(h.serverClients,0);assert.deepEqual(h.calls,[]);
});
