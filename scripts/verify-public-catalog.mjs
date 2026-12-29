import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const REQUEST_TIMEOUT_MS = 30000;
const LOCALES = ["en", "ru", "uk", "es", "pl", "de", "fr"];
const API_HEADERS = {
  "X-Platform": "site",
  "X-App-Id": "kaelisai.com",
  "X-App-Build": process.env.NEXT_PUBLIC_APP_BUILD || "0.1.0",
  "X-App-Version": "2",
};

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function resolveName(value, slug, locale) {
  if (typeof value === "string" && value.trim()) return value;
  if (isObject(value)) {
    const localizedName = value[locale] ?? value[locale.split("-")[0]] ?? value.en;
    if (typeof localizedName === "string" && localizedName.trim()) return localizedName;
    const firstAvailableName = Object.values(value).find(item => typeof item === "string" && item.trim());
    if (typeof firstAvailableName === "string") return firstAvailableName;
  }
  return slug;
}

function isEntity(value) {
  if (!isObject(value)) return false;
  const access = value.access;
  return ((typeof value.id === "string" && value.id.trim()) || Number.isSafeInteger(value.id)) &&
    typeof value.slug === "string" && value.slug && !/[/?#\\]/.test(value.slug) &&
    (value.name === null || typeof value.name === "string" || isObject(value.name)) &&
    (value.description === null || typeof value.description === "string") &&
    (value.site_description === null || typeof value.site_description === "string") &&
    (value.image === null || typeof value.image === "string") &&
    isObject(access) && typeof access.need_new_plan === "boolean";
}

function isSpread(value) {
  return isEntity(value) && isObject(value.matrix);
}

function normalizeCategory(value, locale) {
  if (!isEntity(value)) throw new Error("Invalid v2 category response");
  return {
    id: String(value.id),
    slug: value.slug,
    name: resolveName(value.name, value.slug, locale),
    site_description: value.site_description ?? "",
    image: value.image,
    need_new_plan: value.access.need_new_plan,
  };
}

function normalizeSpread(value, locale) {
  if (!isSpread(value)) throw new Error("Invalid v2 spread response");
  return {
    ...normalizeCategory(value, locale),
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
      os_name: "Web",
      timezone: "UTC",
      locale,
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
    const categories = await loadPages(fetchImpl, resolvedOrigin, session, locale, "/tarot/categories", item => normalizeCategory(item, locale));
    const spreadsByCategory = {};
    const allSpreads = new Map();
    for (const category of categories) {
      const spreads = await loadPages(fetchImpl, resolvedOrigin, session, locale, "/tarot/spreads", item => normalizeSpread(item, locale), category.id);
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
