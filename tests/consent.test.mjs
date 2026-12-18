import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/consent.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
});
const exports = {};
const calls = [];
const storage = new Map();
const context = vm.createContext({ exports, window: { gtag: (...args) => calls.push(args) }, localStorage: {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
} });
vm.runInContext(outputText, context);

test("consent validates records and expires both choices", () => {
  for (const choice of ["granted", "denied"]) {
    assert.equal(exports.readConsent(JSON.stringify({ version: 1, choice, expiresAt: 101 }), 100), choice);
    assert.equal(exports.readConsent(JSON.stringify({ version: 1, choice, expiresAt: 100 }), 100), null);
  }
  for (const value of [null, "broken", "{}", '{"version":2,"choice":"granted","expiresAt":200}', '{"version":1,"choice":"other","expiresAt":200}']) {
    assert.equal(exports.readConsent(value, 100), null);
  }
});

test("saving either banner choice stores the record without changing GA consent", () => {
  calls.length = 0;
  for (const choice of ["granted", "denied"]) {
    exports.saveConsent(choice);
    assert.equal(exports.readConsent(storage.get(exports.CONSENT_KEY)), choice);
  }
  assert.deepEqual(calls, []);
});

test("storage failure does not throw when saving a choice", () => {
  const previous = context.localStorage;
  context.localStorage = { setItem() { throw Error("blocked"); } };
  try {
    assert.doesNotThrow(() => exports.saveConsent("denied"));
  } finally {
    context.localStorage = previous;
  }
});
