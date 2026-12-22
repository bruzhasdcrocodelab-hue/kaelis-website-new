import { bindEnv } from "./env-fixture.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, beforeEach, test } from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/api.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(bindEnv(source), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
});
const key = "kaelis.guest-session";
const v2Key = "kaelis.guest-session.v2";
const originalFetch = globalThis.fetch;
let api;
let storage;
let calls;

beforeEach(async () => {
  storage = new Map();
  calls = [];
  globalThis.window = {
    location: { origin: "http://localhost:3000" },
    navigator: { language: "en-US" },
    crypto: { randomUUID: () => "test-device-id" },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  };
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    if (url.endsWith("/session/bootstrap")) {
      return Response.json({ token_type: "Bearer", access_token: `v2-guest-${calls.length}`, account: { id: "v2-1" } }, { status: 201 });
    }
    return Response.json({ data: { token_type: "Bearer", access_token: `guest-${calls.length}`, guest: { id: 1 } } }, { status: 201 });
  };
  api = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}#${Math.random()}`);
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  delete globalThis.window;
});

test("creates, persists and reuses a guest; concurrent calls share one request", async () => {
  const tokens = await Promise.all([api.getGuestToken(), api.getGuestToken(), api.getGuestToken()]);
  assert.deepEqual(tokens, ["guest-1", "guest-1", "guest-1"]);
  const saved = JSON.parse(storage.get(key));
  assert.equal(saved.token, "guest-1");
  assert.ok(Math.abs(saved.expiresAt - Date.now() - 86_400_000) < 1000);
  assert.equal(await api.getGuestToken(), "guest-1");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/kaelis/user/anonymous");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.credentials, "same-origin");
  assert.equal(calls[0].init.body, undefined);
});

test("creates and reuses a v2 bootstrap session with the v2 account ID", async () => {
  const tokens = await Promise.all([api.getV2GuestToken(), api.getV2GuestToken()]);
  assert.deepEqual(tokens, ["v2-guest-1", "v2-guest-1"]);
  const saved = JSON.parse(storage.get(v2Key));
  assert.equal(saved.token, "v2-guest-1");
  assert.equal(saved.guestId, "v2-1");
  const session = await api.getV2GuestSession();
  assert.equal(session.guestId, "v2-1");
  assert.equal(session.token, "v2-guest-1");
  assert.ok(Math.abs(saved.expiresAt - Date.now() - 86_400_000) < 1000);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/kaelis/session/bootstrap");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.credentials, "same-origin");
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    device_model: "unknown",
    os_name: "Web",
    os_version: "unknown",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    locale: "en-US",
    idfv_hash: null,
    app_set_id_hash: null,
  });
  assert.equal(calls[0].init.headers["X-Platform"], "web");
  assert.equal(calls[0].init.headers["X-Device-Id"], "test-device-id");
  assert.equal(calls[0].init.headers["X-App-Key"], "unknown");
  assert.equal(calls[0].init.headers["X-App-Id"], "unknown");
  assert.equal(calls[0].init.headers["X-App-Build"], "1");
  assert.equal(calls[0].init.headers["X-App-Version"], "1.0.0");
  assert.equal(storage.has(key), false);
});

test("keeps v1 API requests on the v1 token after v2 bootstrap", async () => {
  assert.equal(await api.getV2GuestToken(), "v2-guest-1");
  await api.apiFetch("/tarot/category");
  assert.equal(calls.length, 3);
  assert.equal(calls[0].url, "/api/kaelis/session/bootstrap");
  assert.equal(calls[1].url, "/api/kaelis/user/anonymous");
  assert.equal(calls[2].url, "/api/kaelis/tarot/category");
  assert.equal(calls[2].init.headers.get("Authorization"), "Bearer guest-2");
});

test("channel authorization 401 does not clear a valid v2 guest session", async () => {
  storage.set(v2Key, JSON.stringify({ token: "v2-existing", guestId: "v2-account", expiresAt: Date.now() + 60_000 }));
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return Response.json({ message: "Channel not allowed" }, { status: 401 });
  };
  await api.apiV2Fetch("/broadcasting/auth", { method: "POST", skipSessionClear: true });
  assert.equal(storage.has(v2Key), true);
  assert.equal(calls[0].init.headers.get("Authorization"), "Bearer v2-existing");
});

test("does not persist a v2 session with an invalid account response", async () => {
  globalThis.fetch = async () => Response.json({ token_type: "Bearer", access_token: "v2-token", account: {} });
  await assert.rejects(api.getV2GuestToken(), /invalid token/);
  assert.equal(storage.has(v2Key), false);
});

test("reads an existing valid token from localStorage without a request", async () => {
  storage.set(key, JSON.stringify({ token: "existing", guestId: "1", expiresAt: Date.now() + 60_000 }));
  assert.equal(await api.getGuestToken(), "existing");
  assert.equal(calls.length, 0);
});

test("renews expired, missing and corrupt storage", async () => {
  for (const saved of [JSON.stringify({ token: "old", expiresAt: Date.now() - 1 }), null, "{", "null"]) {
    storage.delete(key);
    if (saved !== null) storage.set(key, saved);
    const previous = calls.length;
    await api.getGuestToken();
    assert.equal(calls.length, previous + 1);
  }
});

test("API requests carry the stored bearer token and preserve caller headers", async () => {
  storage.set(key, JSON.stringify({ token: "existing", guestId: "1", expiresAt: Date.now() + 60_000 }));
  await api.apiFetch("/test?value=1", { headers: { "Accept-Language": "ru" } });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/kaelis/test?value=1");
  assert.equal(calls[0].init.headers.get("Authorization"), "Bearer existing");
  assert.equal(calls[0].init.headers.get("Accept-Language"), "ru");
  assert.equal(calls[0].init.credentials, "same-origin");
  await assert.rejects(api.apiFetch("https://example.com"));
  await assert.rejects(api.apiFetch("/../../outside"));
  assert.equal(calls.length, 1);
});

test("failed authorization is not cached and a later attempt succeeds", async () => {
  const success = globalThis.fetch;
  globalThis.fetch = async () => new Response(null, { status: 503 });
  await assert.rejects(api.getGuestToken(), /503/);
  assert.equal(storage.has(key), false);
  globalThis.fetch = success;
  assert.equal(await api.getGuestToken(), "guest-1");
});

test("invalid success responses are not stored", async () => {
  globalThis.fetch = async () => Response.json({ access_token: "" });
  await assert.rejects(api.getGuestToken(), /invalid token/);
  assert.equal(storage.has(key), false);
});

test("401 invalidates the token without replaying a mutation; next call renews", async () => {
  storage.set(key, JSON.stringify({ token: "revoked", guestId: "1", expiresAt: Date.now() + 60_000 }));
  const success = globalThis.fetch;
  let rejectedCalls = 0;
  globalThis.fetch = async () => { rejectedCalls++; return new Response(null, { status: 401 }); };
  assert.equal((await api.apiFetch("/test", { method: "POST" })).status, 401);
  assert.equal(rejectedCalls, 1);
  assert.equal(storage.size, 0);
  globalThis.fetch = success;
  await api.apiFetch("/test");
  assert.equal(calls.length, 2);
  assert.equal(calls[1].init.headers.get("Authorization"), "Bearer guest-1");
});


test("retains the v1 guest ID for legacy API routes", async () => {
  storage.set(key, JSON.stringify({ token: "legacy", guestId: "old", expiresAt: Date.now() + 60000 }));
  const sessions = await Promise.all([api.getGuestSession(), api.getGuestSession()]);
  assert.equal(calls.length, 0);
  assert.equal(sessions[0].guestId, "old");
  assert.equal(sessions[1].token, sessions[0].token);
  assert.equal(await api.getGuestToken(), sessions[0].token);
  assert.equal(calls.length, 0);
});
