import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/app/api/management/route.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
});
const { POST } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

function submit(body) {
  return POST(new Request("http://localhost/api/management", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
}

const email = "test@example.invalid";
process.env.KV_REST_API_URL = "https://redis.example.invalid";
process.env.KV_REST_API_TOKEN = "test-token";

test("both actions append the original Kaelis request format to Redis", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ result: 1 }));

  for (const type of ["delete", "clear"]) {
    const response = await submit({ type, email: ` ${email} `, createdAt: "client" });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });

    const [url, options] = fetch.mock.calls.at(-1).arguments;
    assert.equal(url, process.env.KV_REST_API_URL);
    assert.equal(options.method, "POST");
    assert.equal(options.headers.Authorization, "Bearer test-token");
    const [command, key, value] = JSON.parse(options.body);
    assert.equal(command, "LPUSH");
    assert.equal(key, "user_requests");
    const entry = JSON.parse(value);
    assert.deepEqual(entry, { type, email, createdAt: new Date(entry.createdAt).toISOString() });
  }
  assert.equal(fetch.mock.callCount(), 2);
});

test("unknown operations and invalid emails never reach Redis", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ result: 1 }));
  for (const body of [null, {}, { type: "other", email }, { type: "clear", email: "bad" }]) {
    assert.equal((await submit(body)).status, 400);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("failed and unconfirmed writes do not report success", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });
  fetch.mock.mockImplementationOnce(async () => Response.json({ error: "failed" }));
  fetch.mock.mockImplementationOnce(async () => Response.json({ result: 1 }, { status: 500 }), 1);
  for (let i = 0; i < 3; i++) {
    const response = await submit({ type: "clear", email });
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { success: false });
  }
});
