import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
const root=fileURLToPath(new URL('..',import.meta.url)),cache=new Map();
function load(relative){
 const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file).exports;
 const fixtureModule={exports:{}};cache.set(file,fixtureModule);
 const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const require=name=>{if(name==='server-only')return {};if(name.startsWith('.'))return load(path.relative(root,path.resolve(path.dirname(file),name+'.ts')));throw new Error('Unexpected dependency '+name);};
 new Function('require','module','exports',js)(require,fixtureModule,fixtureModule.exports);return fixtureModule.exports;
}
const eligibility=load('lib/auth/student-eligibility.ts'),matching=load('lib/matching.ts'),emails=load('lib/auth/email-templates.ts'),catalog=load('lib/program-catalog.ts'),journey=load('lib/journey.ts');
test('Only integer ages 13–19 and grades 9–12 pass public student eligibility',()=>{
 for(let age=13;age<=19;age++)for(let grade=9;grade<=12;grade++)assert.equal(eligibility.isEligibleStudent(age,grade),true);
 for(const [age,grade]of[[12,9],[20,12],[15,8],[15,13],[13.5,9],['15',10],[15,'10'],[null,10],[NaN,10],[Infinity,10]])assert.equal(eligibility.isEligibleStudent(age,grade),false);
});
test('Registration metadata cannot grant roles or bypass missing eligibility',()=>{
 assert.equal(eligibility.registrationEligibility({role:'teacher',age:15,gradeLevel:10}),null);
 assert.deepEqual(eligibility.registrationEligibility({connectphl_age:13,connectphl_grade_level:9,role:'admin'}),{age:13,gradeLevel:9});
 assert.equal(eligibility.registrationEligibility({connectphl_age:12,connectphl_grade_level:9,guardianApproved:true}),null);
});
test('Optional preferences can be saved, deduplicated and cleared without accepting ownership fields',()=>{
 assert.deepEqual(matching.validateMatchingPreferences({interestIds:['stem','stem','music'],goal:'test-prep',gpa:1.1}),{interestIds:['stem','music'],goal:'test-prep',gpa:1.1});
 assert.deepEqual(matching.validateMatchingPreferences({interestIds:[],goal:null,gpa:null}),matching.EMPTY_PREFERENCES);
 for(const value of [{interestIds:['unknown'],goal:null,gpa:null},{interestIds:[],goal:'admin',gpa:null},{interestIds:[],goal:null,gpa:4.1},{interestIds:[],goal:null,gpa:3.141},{interestIds:[],goal:null,gpa:Infinity},{interestIds:[],goal:null,gpa:null,user_id:'another-account'}])assert.throws(()=>matching.validateMatchingPreferences(value));
});
test('Catalog listing and direct detail both enforce minor and GPA restrictions',()=>{
 const minor={age:15,grade_level:10,zip_code:'19104',gpa:null};
 assert.ok(!catalog.getVisiblePrograms('opportunities',minor).some(p=>p.id==='sample-adult-career-bridge'));
 assert.equal(catalog.findVisibleProgram('sample-adult-career-bridge',minor),null);
 assert.equal(catalog.findVisibleProgram('sample-stem-certification',minor),null);
 assert.ok(catalog.findVisibleProgram('sample-stem-certification',{...minor,gpa:3.5}));
 assert.ok(catalog.findVisibleProgram('sample-adult-career-bridge',{...minor,age:19,grade_level:12}));
});
test('Interest matches use chosen interests and resource links remain distinct from fictional programs',()=>{
 const me={age:15,grade_level:10,zip_code:'19104'};
 const options=catalog.getVisiblePrograms('education',me,{interestIds:['college-careers'],goal:'test-prep',gpa:null});
 const sat=options.find(p=>p.id==='resource-sat-practice');assert.ok(sat);assert.equal(sat.matchingInterestCount,1);assert.equal(new URL(sat.resourceUrl).hostname,'satsuite.collegeboard.org');
 assert.ok(options.some(p=>!p.resourceUrl));
});
test('Every Auth template identifies ConnectPHL while preserving Supabase secure placeholders',()=>{
 assert.equal(new Set(emails.AUTH_EMAILS.map(e=>e.id)).size,13);
 for (const email of emails.AUTH_EMAILS) {
   const html = emails.authEmailHtml(email);
   const isConfirmation = email.id === 'confirmation';
   assert.match(email.subject, /ConnectPHL/);
   assert.ok(!email.subject.includes('{{ .Token }}'));
   assert.ok(!/<script|onload=|onclick=|<img/i.test(html));
   assert.match(html, /Team Tech Nova/);
   assert.equal(html.includes('{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=signup'), isConfirmation);
   assert.equal(html.includes('{{ .ConfirmationURL }}'), !!email.action && !isConfirmation);
   assert.equal(html.includes('{{ .Token }}'), !!email.code);
 }
});
test('Email publication settings cannot alter SMTP, login methods, notification toggles or redirects',()=>{
 const settings=emails.authEmailSettings();assert.equal(Object.keys(settings).length,26);assert.ok(Object.keys(settings).every(k=>/^mailer_(subjects|templates)_/.test(k)));assert.ok(!Object.keys(settings).some(k=>/smtp|enabled|site_url|hook|allow_list/.test(k)));
 for(const email of emails.AUTH_EMAILS){const sample=emails.authEmailPreview(email.id);assert.ok(!sample.includes('{{ .'));assert.ok(!sample.includes('supabase.co/auth/v1/verify'));}
});
test('Group topic survives profile detours; arbitrary template IDs and recursive returns are discarded',()=>{
 const url='/study-groups/new?template=sat-math';assert.equal(journey.journeyReturn(url).href,url);
 const profile=new URL(journey.profileHref(url),'https://example.invalid');assert.equal(profile.searchParams.get('next'),url);
 assert.equal(journey.journeyReturn('/study-groups/new?template=https://evil.invalid').href,'/study-groups/new');
 assert.equal(journey.journeyReturn('/auth/login?next='+encodeURIComponent(url)),undefined);
});

test("Search matches student phrases against known facts without treating unknown costs as free", () => {
  const { matchesProgram, programSearch, programSearchHref } = load("lib/program-search.ts");
  const withPhrase = programSearch("free tutor", "all");
  assert.equal(matchesProgram("Neighborhood tutoring circle", ["free"], withPhrase), true);
  assert.equal(matchesProgram("Tutoring with a free trial", [], withPhrase), false);
  assert.equal(matchesProgram("Tutoring", ["free", "after-school"], programSearch("free after school tutoring", "all", "free")), true);
  assert.equal(matchesProgram("Tutoring", ["free"], programSearch("tutoring", "all", "free,online")), false);
  assert.equal(programSearchHref("education", programSearch("tutor", "schedule", "free,unknown")), "/programs?category=education&q=tutor&match=schedule&filters=free");
});

test("Device schedule matching requires every published session and all hours it overlaps", () => {
  const { fitProgramTimes, programSchedule, programFilterTags } = load("lib/program-times.ts");
  const times = [
    { day: 1, start: 15 * 60 + 30, end: 16 * 60 + 30 },
    { day: 3, start: 16 * 60, end: 17 * 60 },
  ];
  assert.deepEqual(programFilterTags({free: true, times}), ["free", "after-school"]);
  assert.equal(fitProgramTimes([], ["1:15"]), null);
  assert.equal(fitProgramTimes(times, []), null);
  assert.equal(fitProgramTimes(times, ["1:16", "3:16"]), false);
  assert.equal(fitProgramTimes(times, ["1:15", "1:16", "3:16"]), true);
  assert.match(programSchedule(times), /Monday, 3:30pm–4:30pm ET/);
});
