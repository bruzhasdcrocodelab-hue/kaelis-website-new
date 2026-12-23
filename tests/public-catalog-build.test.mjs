import assert from "node:assert/strict";
import { test } from "node:test";
import { verifyPublicCatalog } from "../scripts/verify-public-catalog.mjs";

const category = { id: 1, slug: "dreams", name: "Dreams", description: null, site_description: null, image: null, access: { is_available: true, need_new_plan: false, paywall_id: null } };
const spread = { ...category, description: "Dream interpretation", matrix: { 1: [0, 0] } };

function response(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

test("public catalog verifier checks every locale and category spread endpoint", async () => {
  const calls = [];
  await verifyPublicCatalog({
    origin: "https://api.example.test",
    fetchImpl: async (url, options) => {
      const target = new URL(url);
      calls.push({ target, options });
      if (target.pathname === "/api/v2/session/bootstrap") return response(201, { token_type: "Bearer", access_token: "token", account: { id: 9 } });
      if (target.pathname === "/api/v2/tarot/categories") return response(200, { data: [category], meta: { current_page: 1, last_page: 1 } });
      return response(200, { data: [spread], meta: { current_page: 1, last_page: 1 } });
    },
  });
  assert.equal(calls.filter(({ target }) => target.pathname === "/api/v2/session/bootstrap").length, 1);
  const authorization = calls.find(({ target }) => target.pathname === "/api/v2/session/bootstrap").options;
  assert.equal(authorization.headers["Accept-Language"], "en");
  assert.equal(authorization.headers["X-Platform"], "site");
  assert.equal(authorization.headers["X-App-Id"], "kaelisai.com");
  assert.equal(authorization.headers["X-App-Version"], "2");
  assert.deepEqual(JSON.parse(authorization.body), { os_name: "Web", timezone: "UTC", locale: "en" });
  assert.equal(calls.filter(({ target }) => target.pathname === "/api/v2/tarot/categories").length, 7);
  assert.equal(calls.filter(({ target }) => target.pathname === "/api/v2/tarot/spreads").length, 7);
  assert.equal(calls.filter(({ target }) => target.searchParams.has("category_id")).length, 7);
  assert.deepEqual(calls.filter(({ target }) => target.pathname === "/api/v2/tarot/categories").map(({ options }) => options.headers["Accept-Language"]), ["en", "ru", "uk", "es", "pl", "de", "fr"]);
  assert.ok(calls.filter(({ target }) => target.pathname === "/api/v2/tarot/spreads").every(({ options }) => options.headers.Authorization === "Bearer token"));
});

test("public catalog verifier fails on authorization errors", async () => {
  await assert.rejects(
    verifyPublicCatalog({
      origin: "https://api.example.test",
      fetchImpl: async () => response(429, { data: {} }),
    }),
    /Public catalog authorization failed \(429\)/,
  );
});
