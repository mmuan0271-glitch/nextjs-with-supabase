import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const js = ts.transpileModule(fs.readFileSync(new URL("../lib/preview-request.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
function harness(fetcher) {
  let expire, calls = 0, cleared = 0;
  const fixture = { exports: {} };
  new Function("module", "exports", "fetch", "setTimeout", "clearTimeout", js)(fixture, fixture.exports,
    (...args) => { calls++; return fetcher(...args); },
    callback => { expire = callback; return 1; }, () => { cleared++; });
  return { request: fixture.exports.previewRequest, expire: () => expire(), get calls() { return calls; }, get cleared() { return cleared; } };
}
test("A pending preview write expires once and never retries itself", async () => {
  const h = harness((_path, options) => new Promise((_resolve, reject) => options.signal.addEventListener("abort", () => reject(new Error("aborted")))));
  const pending = h.request("/api/demo/profile", { method: "POST" }); h.expire();
  await assert.rejects(pending, /Reload this page/); assert.equal(h.calls, 1); assert.equal(h.cleared, 1);
});
test("The deadline covers a stalled response body as well as response headers", async () => {
  const h = harness(async (_path, options) => ({ ok: true, json: () => new Promise((_resolve, reject) => options.signal.addEventListener("abort", () => reject(new Error("aborted body")))) }));
  const pending = h.request("/api/demo/groups", { method: "POST" }); await Promise.resolve(); h.expire();
  await assert.rejects(pending, /couldn’t confirm/); assert.equal(h.calls, 1); assert.equal(h.cleared, 1);
});
test("Malformed success responses never masquerade as a saved change", async () => {
  for (const value of [null, [], {}, { error: "not saved" }]) {
    const h = harness(async () => ({ ok: true, json: async () => value }));
    await assert.rejects(() => h.request("/api/demo/profile", { method: "POST" }), /couldn’t confirm/); assert.equal(h.calls, 1);
  }
});
test("An ordinary validation failure keeps the server's useful error and permits a manual retry", async () => {
  const h = harness(async () => ({ ok: false, status: 400, json: async () => ({ error: "Accept the agreement." }) }));
  const result = await h.request("/api/demo/profile", { method: "POST" });
  assert.equal(result.response.status, 400); assert.equal(result.result.error, "Accept the agreement."); assert.equal(h.calls, 1);
});
test("Preview transport refuses external URLs and account/database paths", async () => {
  const h = harness(() => { throw new Error("must not fetch"); });
  for (const url of ["https://example.invalid/api/demo/profile", "/auth/sign-up", "/api/real/profile"]) await assert.rejects(() => h.request(url, { method: "POST" }), /valid preview action/);
  assert.equal(h.calls, 0);
});
