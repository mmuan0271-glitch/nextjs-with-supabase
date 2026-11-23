import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const js = ts.transpileModule(fs.readFileSync(new URL("../next.config.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
function configuration(env) {
  const fixture = { exports: {} };
  new Function("module", "exports", "process", js)(fixture, fixture.exports, { env });
  return fixture.exports.default;
}

test("Production automatically uses real Supabase Auth when the new variable is absent", () => {
  assert.equal(configuration({ VERCEL_ENV: "production" }).env.NEXT_PUBLIC_CONNECTPHL_MODE, "supabase");
});
test("A stale demo variable cannot disable real accounts in production", () => {
  assert.equal(configuration({ VERCEL_ENV: "production", NEXT_PUBLIC_CONNECTPHL_MODE: "demo" }).env.NEXT_PUBLIC_CONNECTPHL_MODE, "supabase");
});
test("Previews and local development remain isolated despite real public Supabase variables", () => {
  for (const VERCEL_ENV of [undefined, "preview", "development"]) assert.equal(configuration({ VERCEL_ENV, NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example" }).env.NEXT_PUBLIC_CONNECTPHL_MODE, "demo");
});
test("Vercel previews stay isolated even if a shared mode variable requests real accounts",()=>{
  assert.equal(configuration({VERCEL_ENV:"preview",NEXT_PUBLIC_CONNECTPHL_MODE:"supabase"}).env.NEXT_PUBLIC_CONNECTPHL_MODE,"demo");
});
test("Connected test environments require an explicit mode and reject mistyped modes", () => {
  assert.equal(configuration({ VERCEL_ENV: "development", NEXT_PUBLIC_CONNECTPHL_MODE: "supabase" }).env.NEXT_PUBLIC_CONNECTPHL_MODE, "supabase");
  assert.throws(() => configuration({ NEXT_PUBLIC_CONNECTPHL_MODE: "prod" }), /must be demo or supabase/);
});
