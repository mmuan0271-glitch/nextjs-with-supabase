import fs from 'node:fs';
import ts from 'typescript';
const source=fs.readFileSync(new URL('../lib/auth/email-templates.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const fixtureModule={exports:{}};new Function('module','exports',js)(fixtureModule,fixtureModule.exports);
fs.writeFileSync(new URL('../supabase/release/auth-email-settings.review.json',import.meta.url),JSON.stringify(fixtureModule.exports.authEmailSettings(),null,2)+'\n');
console.log('Generated review-only Auth email settings. Nothing published.');
