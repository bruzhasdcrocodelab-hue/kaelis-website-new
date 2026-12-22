import { bindEnv } from "./env-fixture.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const sockets = [];
const calls = [];
class FakePusher {
  constructor(key, options) {
    this.key = key; this.options = options; this.connectionEvents = {};
    this.connection = { bind: (name, fn) => { this.connectionEvents[name] = fn; } };
  }
}
class FakeEcho {
  constructor(options) {
    sockets.push(this); this.options = options; this.connectionEvents = options.client.connectionEvents;
    this.connector = { pusher: options.client };
  }
  private(name) { this.channel = name; return this; }
  listen(name, fn) { this.event = name; this.answer = fn; return this; }
  subscribed(fn) { this.ready = fn; return this; }
  error(fn) { this.failed = fn; return this; }
  disconnect() { this.closed = true; }
}
globalThis.__Echo = FakeEcho;
globalThis.__Pusher = FakePusher;
globalThis.__configuration = { web_socket: {
  key: "test-key", host: "socket.example.test", port: 443, force_tls: true,
  auth: "https://stagtest.kaelisai.com/api/v2/broadcasting/auth",
  channel_prefix: "v2.user.", event: "v2.event",
} };
globalThis.__apiV2Fetch = async (path, init) => {
  calls.push({ path, init });
  if (path === "/configuration") return Response.json({ data: globalThis.__configuration });
  return Response.json({ auth: "signed-channel", channel_data: "channel-context" });
};
let source = await readFile(new URL("../src/lib/tarot/socket.ts", import.meta.url), "utf8");
source = source.replace('import Echo from "laravel-echo";', 'const Echo = globalThis.__Echo;')
  .replace('import Pusher from "pusher-js";', 'const Pusher = globalThis.__Pusher;')
  .replace('import { apiV2Fetch, getV2GuestSession } from "../api";', 'const apiV2Fetch = (...args) => globalThis.__apiV2Fetch(...args); const getV2GuestSession = async () => ({ guestId: "account-v2", token: "test-token" });')
  .replace('import { record, TarotError } from "./reading";', 'const record = v => v; class TarotError extends Error {}');
const js = ts.transpileModule(bindEnv(source), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const { connectReadingSocket } = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

test("waits for private subscription, forwards answer events, resyncs and disconnects on abort", async () => {
  const controller = new AbortController(); let reconnects = 0, disconnects = 0, resolved = false; const events = [];
  calls.length = 0;
  const pending = connectReadingSocket("uk", controller.signal, e => events.push(e), () => reconnects++, () => disconnects++).then(close => { resolved = true; return close; });
  await new Promise(r => setImmediate(r));
  const socket = sockets.at(-1);
  assert.equal(resolved, false);
  assert.equal(socket.channel, "v2.user.account-v2");
  assert.equal(socket.event, ".v2.event");
  assert.equal(socket.options.client.key, "test-key");
  assert.equal(socket.options.client.options.channelAuthorization.endpoint, "/api/kaelis/v2/broadcasting/auth");
  assert.equal(calls[0].path, "/configuration");
  assert.equal(calls[0].init.headers["Accept-Language"], "uk");
  socket.ready(); await pending; socket.ready();
  assert.equal(reconnects, 1);
  socket.answer({ type: "tarot.answer.ready", data: { reading_id: 1 } });
  assert.equal(events.length, 1);
  const authorization = socket.options.client.options.channelAuthorization.customHandler;
  const authorized = new Promise((resolve, reject) => authorization(
    { socketId: "123.456", channelName: "private-v2.user.account-v2" },
    (error, value) => error ? reject(error) : resolve(value),
  ));
  assert.deepEqual(await authorized, { auth: "signed-channel", channel_data: "channel-context" });
  assert.equal(calls[1].path, "/broadcasting/auth");
  assert.equal(calls[1].init.method, "POST");
  assert.deepEqual(JSON.parse(calls[1].init.body), { socket_id: "123.456", channel_name: "private-v2.user.account-v2" });
  socket.connectionEvents.disconnected(); assert.equal(disconnects, 1);
  controller.abort(); assert.equal(socket.closed, true);
  socket.answer({ type: "tarot.answer.ready" }); assert.equal(events.length, 1);
});
test("subscription failure closes the socket and rejects before creating a reading", async () => {
  const controller = new AbortController();
  const pending = connectReadingSocket("en", controller.signal, () => {}, () => {}, () => {});
  await new Promise(r => setImmediate(r));
  const socket = sockets.at(-1); socket.failed();
  await assert.rejects(pending, /authorization failed/);
  assert.equal(socket.closed, true);
});
test("null staging configuration is a recoverable transport failure", async () => {
  globalThis.__configuration.web_socket.key = null;
  await assert.rejects(connectReadingSocket("en", new AbortController().signal, () => {}, () => {}, () => {}), /configuration unavailable/);
});
test("rejects a WebSocket authorization URL outside the v2 backend endpoint", async () => {
  globalThis.__configuration.web_socket.key = "test-key";
  globalThis.__configuration.web_socket.auth = "https://evil.test/api/v2/broadcasting/auth";
  await assert.rejects(connectReadingSocket("en", new AbortController().signal, () => {}, () => {}, () => {}), /Invalid WebSocket authorization endpoint/);
});
