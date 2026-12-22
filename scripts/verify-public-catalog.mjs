import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const REQUEST_TIMEOUT_MS = 30000;
const LOCALES = ["en", "ru", "uk"];
const API_HEADERS = {
  "X-Platform": "web",
  "X-App-Key": "unknown",
  "X-App-Id": "unknown",
  "X-App-Build": "1",
  "X-App-Version": "1.0.0",
};

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isEntity(value) {
  if (!isObject(value)) return false;
  const access = value.access;
  return ((typeof value.id === "string" && value.id.trim()) || Number.isSafeInteger(value.id)) &&
    typeof value.slug === "string" && value.slug && !/[/?#\\]/.test(value.slug) &&
    typeof value.name === "string" &&
    (value.description === null || typeof value.description === "string") &&
    (value.site_description === null || typeof value.site_description === "string") &&
    (value.image === null || typeof value.image === "string") &&
    isObject(access) && typeof access.need_new_plan === "boolean";
}

function isSpread(value) {
  return isEntity(value) && isObject(value.matrix);
}

function normalizeCategory(value) {
  if (!isEntity(value)) throw new Error("Invalid v2 category response");
  return {
    id: String(value.id),
    slug: value.slug,
    name: value.name,
    site_description: value.site_description ?? "",
    image: value.image,
    need_new_plan: value.access.need_new_plan,
  };
}

function normalizeSpread(value) {
  if (!isSpread(value)) throw new Error("Invalid v2 spread response");
  return {
    ...normalizeCategory(value),
    description: value.description ?? "",
    matrix: value.matrix,
  };
}

async function environmentOrigin(readEnvironment = readFile) {
  const inline = process.env.NEXT_PUBLIC_BACKEND_ORIGIN?.trim();
  if (inline) return new URL(inline).origin;
  const source = await readEnvironment(".env", "utf8");
  const value = source.match(/^NEXT_PUBLIC_BACKEND_ORIGIN\s*=\s*(.+)\s*$/m)?.[1].replace(/^['"]|['"]$/g, "").trim();
  if (!value) throw new Error("Missing environment variable: NEXT_PUBLIC_BACKEND_ORIGIN");
  return new URL(value).origin;
}

async function requestJson(fetchImpl, url, options) {
  const response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  return { status: response.status, body: await response.json().catch(() => null) };
}

async function publicSession(fetchImpl, origin) {
  const deviceId = randomUUID();
  const locale = "en";
  const response = await requestJson(fetchImpl, new URL("/api/v2/session/bootstrap", origin), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Accept-Language": locale,
      "X-Device-Id": deviceId,
      ...API_HEADERS,
    },
    body: JSON.stringify({
      device_model: "unknown",
      os_name: "Web",
      os_version: "unknown",
      timezone: "UTC",
      locale,
      idfv_hash: null,
      app_set_id_hash: null,
    }),
  });
  const token = response.body;
  if (response.status < 200 || response.status >= 300 || token?.token_type !== "Bearer" || typeof token.access_token !== "string" || !token.access_token.trim()) {
    throw new Error(`Public catalog authorization failed (${response.status}): ${response.body?.message ?? "invalid v2 session response"}`);
  }
  return { token: token.access_token, deviceId };
}

async function loadPages(fetchImpl, origin, session, locale, path, normalize, categoryId) {
  let page = 1;
  let lastPage = 1;
  const items = [];
  while (page <= lastPage) {
    const url = new URL(`/api/v2${path}`, origin);
    url.searchParams.set("page", String(page));
    url.searchParams.set("per_page", "50");
    if (categoryId !== undefined) url.searchParams.set("category_id", categoryId);
    const response = await requestJson(fetchImpl, url, {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.token}`,
        "Accept-Language": locale,
        "X-Device-Id": session.deviceId,
        ...API_HEADERS,
      },
    });
    const meta = response.body?.meta;
    if (response.status < 200 || response.status >= 300 || !Array.isArray(response.body?.data) ||
      !response.body.data.every(item => { try { normalize(item); return true; } catch { return false; } }) ||
      !Number.isInteger(meta?.last_page) || meta.last_page < page || meta.current_page !== page) {
      throw new Error(`Invalid public catalog response (${response.status})`);
    }
    items.push(...response.body.data.map(normalize));
    lastPage = meta.last_page;
    page += 1;
  }
  return items;
}

export async function verifyPublicCatalog({ fetchImpl = fetch, origin } = {}) {
  const resolvedOrigin = origin ?? await environmentOrigin();
  const session = await publicSession(fetchImpl, resolvedOrigin);
  const catalog = {};
  for (const locale of LOCALES) {
    const categories = await loadPages(fetchImpl, resolvedOrigin, session, locale, "/tarot/categories", normalizeCategory);
    const spreadsByCategory = {};
    const allSpreads = new Map();
    for (const category of categories) {
      const spreads = await loadPages(fetchImpl, resolvedOrigin, session, locale, "/tarot/spreads", normalizeSpread, category.id);
      spreadsByCategory[category.id] = spreads;
      for (const spread of spreads) allSpreads.set(spread.id, spread);
    }
    catalog[locale] = { categories, spreads: [...allSpreads.values()], spreadsByCategory };
  }
  return { token: session.token, catalog };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  verifyPublicCatalog().then(
    () => process.stdout.write("Public catalog verified.\n"),
    (error) => { process.stderr.write(`${error.message}\n`); process.exitCode = 1; },
  );
}
