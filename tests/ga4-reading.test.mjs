import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/kaelis-ga4.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
});

async function load(search = "") {
  const events = [];
  globalThis.window = { location: { search }, gtag: (...args) => events.push(args) };
  const exports = {};
  new Function("exports", "require", outputText)(exports, name => {
    assert.equal(name, "./analytics");
    return {
      sendAnalyticsEvent(event, params) {
        window.gtag("event", event, params);
      },
    };
  });
  return { ...exports, events };
}

const metadata = { category_id: 9, spread_id: "38", locale: "ru", question: "private" };

test("one submit, completion, and visible result per reading attempt", async () => {
  const api = await load("?kaelis_debug=1");
  const attempt = api.startReading(metadata);
  const onVisible = attempt.complete();
  attempt.complete();
  onVisible();
  onVisible();
  assert.deepEqual(api.events.map(event => event[1]), [
    "tarot_question_submit", "tarot_reading_complete", "tarot_result_view",
  ]);
  assert.deepEqual(api.events[0][2], {
    send_to: "G-B6EK9NFKV5", category_id: "9", spread_id: "38", locale: "ru", debug_mode: true,
  });
  assert.equal(JSON.stringify(api.events).includes("private"), false);
});

test("reading events are sent without an explicit analytics consent and debug is opt-in", async () => {
  const normal = await load();
  normal.startReading(metadata);
  assert.equal(normal.events[0][1], "tarot_question_submit");
  assert.equal("debug_mode" in normal.events[0][2], false);
});

test("invalid identifiers and analytics errors do not break readings", async () => {
  const api = await load();
  api.startReading({ ...metadata, category_id: "personal" });
  window.gtag = () => { throw new Error("offline"); };
  assert.doesNotThrow(() => api.startReading(metadata).complete()());
  assert.deepEqual(api.events, []);
});

test("result visibility waits for a visible heading in the active tab", async () => {
  const api = await load();
  const document = new EventTarget();
  document.visibilityState = "hidden";
  globalThis.document = document;
  let observe;
  let disconnected = false;
  globalThis.IntersectionObserver = class {
    constructor(callback) { observe = callback; }
    observe() {}
    disconnect() { disconnected = true; }
  };
  const onVisible = api.startReading(metadata).complete();
  api.observeResult({}, onVisible);
  observe([{ isIntersecting: true, intersectionRatio: 1 }]);
  assert.deepEqual(api.events.map(event => event[1]), ["tarot_question_submit", "tarot_reading_complete"]);
  document.visibilityState = "visible";
  document.dispatchEvent(new Event("visibilitychange"));
  assert.deepEqual(api.events.map(event => event[1]), ["tarot_question_submit", "tarot_reading_complete", "tarot_result_view"]);
  observe([{ isIntersecting: true, intersectionRatio: 0.8 }]);
  assert.deepEqual(api.events.map(event => event[1]), ["tarot_question_submit", "tarot_reading_complete", "tarot_result_view"]);
  assert.equal(disconnected, true);
  delete globalThis.document;
  delete globalThis.IntersectionObserver;
});
