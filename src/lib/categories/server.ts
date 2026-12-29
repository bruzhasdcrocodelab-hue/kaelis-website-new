import "server-only";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Locale } from "@/lang";
import { BACKEND_API_V2_BASE, BACKEND_ORIGIN } from "@/lib/config/env";
import {
  API_V2_APP_BUILD,
  API_V2_APP_ID,
  API_V2_APP_VERSION,
  API_V2_PLATFORM,
  REQUEST_TIMEOUT_MS,
} from "@/lib/config/constants";
import type { TarotCategory, TarotSpread } from "./catalog";

type ApiResponse = { status: number; body: unknown };
type PublicSession = { token: string; deviceId: string };

async function requestJson(url: URL, headers: Record<string, string>, init: RequestInit = {}): Promise<ApiResponse> {
  const response = await fetch(url, {
    ...init,
    headers,
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  return { status: response.status, body: await response.json().catch(() => null) };
}

async function requestTokenJson(deviceId: string): Promise<ApiResponse> {
  const body = JSON.stringify({
    os_name: "Web",
    timezone: "UTC",
    locale: "en",
  });
  return requestJson(new URL(`${BACKEND_API_V2_BASE}/session/bootstrap`), {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Accept-Language": "en",
    "X-Platform": API_V2_PLATFORM,
    "X-Device-Id": deviceId,
    "X-App-Id": API_V2_APP_ID,
    "X-App-Build": API_V2_APP_BUILD,
    "X-App-Version": API_V2_APP_VERSION,
  }, { method: "POST", body });
}

function isItem(value: unknown): value is Omit<TarotCategory, "id"> & { id: string | number } {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return ((typeof item.id === "string" && !!item.id.trim()) || (typeof item.id === "number" && Number.isSafeInteger(item.id))) &&
    typeof item.slug === "string" && !!item.slug && !/[/?#\\]/.test(item.slug) &&
    typeof item.name === "string" && typeof item.site_description === "string" &&
    (item.image === null || typeof item.image === "string") && typeof item.need_new_plan === "boolean";
}

function resolveName(value: unknown, slug: string, locale: Locale): string {
  if (typeof value === "string" && value.trim()) return value;
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const names = value as Record<string, unknown>;
    const localizedName = names[locale] ?? names[locale.split("-")[0]] ?? names.en;
    if (typeof localizedName === "string" && localizedName.trim()) return localizedName;
    const firstAvailableName = Object.values(names).find(item => typeof item === "string" && item.trim());
    if (typeof firstAvailableName === "string") return firstAvailableName;
  }
  return slug;
}

function isV2Entity(value: unknown): value is Record<string, unknown> & {
  id: string | number;
  slug: string;
  name: unknown;
  description: string | null;
  site_description: string | null;
  image: string | null;
  access: { need_new_plan: boolean };
} {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  const access = item.access;
  return ((typeof item.id === "string" && !!item.id.trim()) || (typeof item.id === "number" && Number.isSafeInteger(item.id))) &&
    typeof item.slug === "string" && !!item.slug && !/[/?#\\]/.test(item.slug) &&
    (item.name === null || typeof item.name === "string" || (!!item.name && typeof item.name === "object" && !Array.isArray(item.name))) &&
    (item.description === null || typeof item.description === "string") &&
    (item.site_description === null || typeof item.site_description === "string") &&
    (item.image === null || typeof item.image === "string") &&
    !!access && typeof access === "object" && !Array.isArray(access) &&
    typeof (access as Record<string, unknown>).need_new_plan === "boolean";
}

function normalizeCategory(value: unknown, locale: Locale): TarotCategory {
  if (!isV2Entity(value)) throw new Error("Invalid public catalog response");
  return {
    id: String(value.id),
    slug: value.slug,
    name: resolveName(value.name, value.slug, locale),
    site_description: value.site_description ?? "",
    image: value.image,
    need_new_plan: value.access.need_new_plan,
  };
}

function normalizeSpread(value: unknown, locale: Locale): TarotSpread {
  if (!isV2Entity(value) || !value.matrix || typeof value.matrix !== "object" || Array.isArray(value.matrix)) {
    throw new Error("Invalid public catalog response");
  }
  return {
    ...normalizeCategory(value, locale),
    description: value.description ?? "",
    matrix: value.matrix as Record<string, unknown>,
  };
}

async function publicSession(): Promise<PublicSession> {
  const deviceId = randomUUID();
  const buildToken = process.env.PUBLIC_CATALOG_TOKEN;
  if (buildToken?.trim()) return { token: buildToken, deviceId };
  const response = await requestTokenJson(deviceId);
  const body = response.body as { token_type?: unknown; access_token?: unknown } | null;
  if (response.status < 200 || response.status >= 300 || body?.token_type !== "Bearer" || typeof body?.access_token !== "string" || !body.access_token.trim()) {
    throw new Error(`Public catalog authorization failed (${response.status})`);
  }
  return { token: body.access_token, deviceId };
}

type SnapshotKind = "categories" | "spreads" | "spreadsByCategory";

function buildCatalogItems<T>(locale: Locale, kind: SnapshotKind, categoryId?: string): T[] | null {
  const snapshotPath = process.env.PUBLIC_CATALOG_SNAPSHOT_PATH;
  if (!snapshotPath) return null;
  let catalog: unknown;
  try {
    catalog = JSON.parse(readFileSync(snapshotPath, "utf8"));
  } catch {
    throw new Error("Invalid public catalog build snapshot");
  }
  if (!catalog || typeof catalog !== "object") throw new Error("Invalid public catalog build snapshot");
  const localeCatalog = (catalog as Record<string, unknown>)[locale];
  if (!localeCatalog || typeof localeCatalog !== "object") throw new Error("Invalid public catalog build snapshot");
  const snapshot = localeCatalog as {
    categories?: unknown;
    spreads?: unknown;
    spreadsByCategory?: Record<string, unknown>;
  };
  const items = kind === "categories"
    ? snapshot.categories
    : kind === "spreadsByCategory"
      ? snapshot.spreadsByCategory?.[categoryId ?? ""]
      : snapshot.spreads;
  const isValid = kind === "categories" ? isItem : isSpread;
  if (!Array.isArray(items) || !items.every(isValid)) throw new Error("Invalid public catalog build snapshot");
  return items as T[];
}

async function loadPages<T>(
  locale: Locale,
  path: string,
  session: PublicSession,
  normalize: (value: unknown) => T,
  kind: SnapshotKind,
  categoryId?: string,
): Promise<T[]> {
  const buildItems = buildCatalogItems<T>(locale, kind, categoryId);
  if (buildItems) return buildItems;
  const items: T[] = [];
  let lastPage = 1;
  for (let page = 1; page <= lastPage; page++) {
    const url = new URL(`${BACKEND_API_V2_BASE}${path}`, BACKEND_ORIGIN);
    url.searchParams.set("page", String(page));
    url.searchParams.set("per_page", "50");
    if (categoryId) url.searchParams.set("category_id", categoryId);
    const response = await requestJson(url, {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.token}`,
      "Accept-Language": locale,
      "X-Platform": API_V2_PLATFORM,
      "X-Device-Id": session.deviceId,
      "X-App-Id": API_V2_APP_ID,
      "X-App-Build": API_V2_APP_BUILD,
      "X-App-Version": API_V2_APP_VERSION,
    });
    const body = response.body as { data?: unknown; meta?: { last_page?: unknown; current_page?: unknown } } | null;
    const meta = body?.meta;
    if (response.status < 200 || response.status >= 300 || !Array.isArray(body?.data) || !body.data.every(item => {
      try { normalize(item); return true; } catch { return false; }
    }) ||
      typeof meta?.last_page !== "number" || !Number.isInteger(meta.last_page) || meta.last_page < page || meta.current_page !== page) {
      throw new Error(`Invalid public catalog response (${response.status})`);
    }
    lastPage = meta.last_page;
    items.push(...body.data.map(normalize));
  }
  return items;
}

function isSpread(value: unknown): value is TarotSpread {
  return isItem(value) && typeof (value as TarotSpread).description === "string" &&
    !!(value as TarotSpread).matrix && typeof (value as TarotSpread).matrix === "object" && !Array.isArray((value as TarotSpread).matrix);
}

async function fetchPublicCategories(locale: Locale, session: PublicSession): Promise<TarotCategory[]> {
  return loadPages(locale, "/tarot/categories", session, item => normalizeCategory(item, locale), "categories");
}

async function fetchCategorySpreads(locale: Locale, session: PublicSession, categoryId: string): Promise<TarotSpread[]> {
  return loadPages(locale, "/tarot/spreads", session, item => normalizeSpread(item, locale), "spreadsByCategory", categoryId);
}

export async function loadPublicCategories(locale: Locale): Promise<TarotCategory[]> {
  return fetchPublicCategories(locale, await publicSession());
}

export async function loadPublicSpreads(locale: Locale, categoryId?: string | null): Promise<TarotSpread[]> {
  const session = await publicSession();
  if (categoryId !== null && categoryId !== undefined) {
    return fetchCategorySpreads(locale, session, categoryId);
  }
  const snapshot = buildCatalogItems<TarotSpread>(locale, "spreads");
  if (snapshot) return snapshot;
  const categories = await fetchPublicCategories(locale, session);
  const lists = await Promise.all(categories.map(category => fetchCategorySpreads(locale, session, category.id)));
  const unique = new Map<string, TarotSpread>();
  for (const spreads of lists) {
    for (const spread of spreads) unique.set(spread.id, spread);
  }
  return [...unique.values()];
}

export async function loadPublicTarotCatalog(locale: Locale): Promise<{ categories: TarotCategory[]; spreadsByCategory: Record<string, TarotSpread[]> }> {
  const session = await publicSession();
  const categories = await fetchPublicCategories(locale, session);
  const spreadsByCategory: Record<string, TarotSpread[]> = {};
  for (const category of categories) {
    spreadsByCategory[category.id] = await fetchCategorySpreads(locale, session, category.id);
  }
  return { categories, spreadsByCategory };
}
