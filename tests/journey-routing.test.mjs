import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("..", import.meta.url));
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const fixture = { exports: {} }; cache.set(file, fixture);
  const js = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  new Function("require", "module", "exports", js)(name => load(path.resolve(path.dirname(file), `${name}.ts`)), fixture, fixture.exports);
  return fixture.exports;
}
const { signInDestination, signupDestination, accountHref, callbackDestination } = load(path.join(root, "lib/auth/journey.ts"));
const { authRedirectResponse } = load(path.join(root, "lib/auth/redirect.ts"));

test("Sign-in cannot send users back into an auth gate, callback, or API", () => {
  for (const target of ["/auth/login", "/auth/login?next=/auth/login", "/auth/callback?code=old", "/auth/confirm", "/auth/sign-up-success", "/api/demo/profile", "/unknown-page"]) {
    assert.equal(signInDestination(target), "/home", target);
  }
});
test("External, encoded, and malformed destinations fall back to categories", () => {
  for (const target of ["https://evil.invalid", "//evil.invalid", "/%2f%2fevil.invalid", "/\\evil.invalid", "/%2561uth/login", "/auth/login\n", "javascript:alert(1)"]) assert.equal(signInDestination(target), "/home", target);
});
test("A legitimate profile detour preserves the exact group or category", () => {
  for (const next of ["/study-groups/new", "/study-groups/10000000-0000-4000-8000-000000000001", "/programs?category=opportunities", "/planner"]) {
    const target = `/profile?${new URLSearchParams({ next })}`;
    assert.equal(signInDestination(target), target);
    const signup = new URL(accountHref("sign-up", target), "https://connectphl.invalid");
    assert.equal(signupDestination(signup.searchParams.get("next")), target);
    assert.equal(callbackDestination(target), target);
  }
});
test("Repeated signup, sign-in, and terms navigation cannot grow recursive returns", () => {
  for (const initial of ["/home", "/profile", "/profile?next=/profile?next=/auth/login", "/profile?next=/study-groups/new", "/programs?category=activities"]) {
    let target = signupDestination(initial);
    const canonical = target;
    for (let count = 0; count < 50; count++) {
      const signin = new URL(accountHref("login", target), "https://connectphl.invalid");
      target = signupDestination(signInDestination(signin.searchParams.get("next")));
      assert.equal(target, canonical); assert.ok(target.length < 300);
    }
  }
});
test("Profile return URLs cannot point back to profile, signup, or terms", () => {
  for (const next of ["/profile", "/profile?next=/profile", "/auth/sign-up", "/terms", "//evil.invalid"]) assert.equal(signInDestination(`/profile?${new URLSearchParams({ next })}`), "/profile");
});
test("Password recovery keeps its valid destination without allowing callback loops", () => {
  assert.equal(callbackDestination("/auth/update-password"), "/auth/update-password");
  assert.equal(callbackDestination("/auth/callback?next=/auth/callback"), "/home");
  assert.equal(signInDestination("/auth/update-password"), "/home");
});
test("Auth redirects keep session cookies on the browser's original origin", () => {
  for (const destination of ["/home", "/auth/update-password"]) {
    const response = authRedirectResponse(destination);
    assert.equal(response.status, 303);
    assert.equal(response.headers.get("location"), destination);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  }
});
