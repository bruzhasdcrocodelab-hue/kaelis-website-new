import type { Locale } from "@/lang";
import { localizedHref } from "@/lib/routing";
import { apiV2Fetch } from "../api";
import { REQUEST_TIMEOUT_MS } from "../config/constants";

export interface TarotCategory {
  id: string;
  slug: string;
  name: string;
  site_description: string;
  image: string | null;
  matrix?: unknown;
  need_new_plan: boolean;
}

export interface TarotSpread extends TarotCategory {
  description: string;
  matrix: Record<string, unknown>;
}

export type CatalogState<T> =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; data: T[] };

export const INITIAL_STATE = { status: "loading" } as const;

type V2CatalogEntity = {
  id: string | number;
  slug: string;
  name: string | Record<string, unknown> | null;
  description: string | null;
  site_description: string | null;
  image: string | null;
  matrix?: unknown;
  access: { need_new_plan: boolean };
};

function resolveName(value: V2CatalogEntity["name"], slug: string, locale: Locale): string {
  if (typeof value === "string" && value.trim()) return value;
  if (!value || typeof value !== "object") return slug;
  const localizedName = value[locale] ?? value[locale.split("-")[0]] ?? value.en;
  if (typeof localizedName === "string" && localizedName.trim()) return localizedName;
  const firstAvailableName = Object.values(value).find(item => typeof item === "string" && item.trim());
  return typeof firstAvailableName === "string" ? firstAvailableName : slug;
}

function isV2Entity(value: unknown): value is V2CatalogEntity {
  if (!value || typeof value !== "object") return false;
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
  if (!isV2Entity(value)) throw new Error("Invalid catalog response");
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
    throw new Error("Invalid catalog response");
  }
  return {
    ...normalizeCategory(value, locale),
    description: value.description ?? "",
    matrix: value.matrix as Record<string, unknown>,
  };
}

/** Fetch every page locally; never follow absolute paginator URLs with a token. */
async function loadPages<T>(
  locale: Locale,
  path: string,
  normalize: (value: unknown, locale: Locale) => T,
  filters?: Record<string, string>,
): Promise<T[]> {
  const items: T[] = [];
  let lastPage = 1;
  for (let page = 1; page <= lastPage; page++) {
    const query = new URLSearchParams({ ...filters, page: String(page), per_page: "50" });
    const response = await apiV2Fetch(`${path}?${query}`, {
      headers: { "Accept-Language": locale },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    const body = await response.json();
    if (!Array.isArray(body?.data) || !body.data.every((item: unknown) =>
      isV2Entity(item) && (path !== "/tarot/spreads" || (!!item.matrix && typeof item.matrix === "object" && !Array.isArray(item.matrix)))) ||
      !Number.isInteger(body?.meta?.last_page) || body.meta.last_page < page ||
      body.meta.current_page !== page) {
      throw new Error("Invalid catalog response");
    }
    lastPage = body.meta.last_page;
    items.push(...body.data.map((item: unknown) => normalize(item, locale)));
  }
  return items;
}

async function loadCategorySpreads(locale: Locale, categoryId: string): Promise<TarotSpread[]> {
  return loadPages(locale, "/tarot/spreads", normalizeSpread, { category_id: categoryId });
}

// undefined loads categories; null aggregates category-specific spread endpoints.
export async function loadCatalog(locale: Locale, categoryId?: string | null): Promise<TarotCategory[] | TarotSpread[]> {
  if (categoryId === undefined) {
    return loadPages(locale, "/tarot/categories", normalizeCategory);
  }
  if (categoryId !== null) {
    return loadCategorySpreads(locale, categoryId);
  }

  const categories = await loadPages(locale, "/tarot/categories", normalizeCategory);
  const spreadsByCategory = await Promise.all(categories.map(category => loadCategorySpreads(locale, category.id)));
  const uniqueSpreads = new Map<string, TarotSpread>();
  for (const spreads of spreadsByCategory) {
    for (const spread of spreads) uniqueSpreads.set(spread.id, spread);
  }
  return [...uniqueSpreads.values()];
}

/** One store per locale/provider: shared requests, no cross-language responses. */
export function createCatalogStore(locale: Locale, initial?: {
  categories?: TarotCategory[];
  spreadsByCategory?: Record<string, TarotSpread[]>;
  allSpreads?: TarotSpread[];
}) {
  const states = new Map<string, CatalogState<TarotCategory | TarotSpread>>();
  if (initial?.categories) states.set("categories", { status: "success", data: initial.categories });
  if (initial?.allSpreads) states.set("all-spreads", { status: "success", data: initial.allSpreads });
  for (const [categoryId, spreads] of Object.entries(initial?.spreadsByCategory ?? {})) {
    states.set(`spreads:${categoryId}`, { status: "success", data: spreads });
  }
  const pending = new Map<string, Promise<void>>();
  const listeners = new Set<() => void>();
  const keyFor = (categoryId?: string | null) => categoryId === undefined ? "categories" : categoryId === null ? "all-spreads" : `spreads:${categoryId}`;
  const publish = () => listeners.forEach((listener) => listener());
  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    getSnapshot(categoryId?: string | null) { return states.get(keyFor(categoryId)) ?? INITIAL_STATE; },
    load(categoryId?: string | null, retry = false): Promise<void> {
      const key = keyFor(categoryId);
      const running = pending.get(key);
      if (running) return running;
      if (!retry && states.has(key)) return Promise.resolve();
      states.set(key, INITIAL_STATE);
      const request = loadCatalog(locale, categoryId).then(
        (data) => { states.set(key, { status: "success", data }); },
        () => { states.set(key, { status: "error" }); },
      ).finally(() => { pending.delete(key); publish(); });
      pending.set(key, request);
      publish();
      return request;
    },
  };
}

export function cardCount(spread: TarotSpread): number | null {
  if (!spread.matrix || typeof spread.matrix !== "object" || Array.isArray(spread.matrix)) return null;
  const positions = Object.values(spread.matrix);
  return positions.length > 0 && positions.every((position) =>
    Array.isArray(position) && position.length === 2 && position.every((n) => typeof n === "number" && Number.isFinite(n)))
    ? positions.length : null;
}

export function categoryHref(slug: string, locale: Locale) { return localizedHref(locale, `/tarot/${encodeURIComponent(slug)}`); }
export function spreadHref(categorySlug: string, spreadSlug: string, locale: Locale) {
  return `${categoryHref(categorySlug, locale)}/${encodeURIComponent(spreadSlug)}`;
}

const DEFAULT_SPREADS: Readonly<Record<string, string>> = {
  dreams: "dream",
  personality: "celtic-cross",
  education: "opportunities",
  trips: "trip",
  health: "health",
  decision: "decision",
  hidden: "secret",
  forecast: "prediction",
  "soul-path": "whats-inside",
  love: "love",
  work: "my-job",
  family: "celtic-cross",
  money: "celtic-cross",
  "instant-answer": "triplet",
};

const categoriesWithDefaultSpreadRedirect = new Set(["decision", "health", "trips"]);

export function redirectsDefaultSpread(categorySlug: string): boolean {
  return categoriesWithDefaultSpreadRedirect.has(categorySlug);
}

export function defaultSpreadSlug(categorySlug: string, spreads: TarotSpread[]): string | undefined {
  if (Object.hasOwn(DEFAULT_SPREADS, categorySlug)) return DEFAULT_SPREADS[categorySlug];
  return spreads.length === 1 ? spreads[0].slug : spreads.length > 1 ? "triplet" : undefined;
}

export function resolveCatalogPath(categories: TarotCategory[], spreads: TarotSpread[], path: string[], defaultSpread?: TarotSpread) {
  if (path.length < 1 || path.length > 2) return null;
  const category = categories.find((item) => item.slug === path[0]);
  if (!category) return null;
  const slug = path.length === 2 ? path[1] : defaultSpreadSlug(category.slug, spreads);
  const spread = spreads.find((item) => item.slug === slug)
    ?? (path.length === 1 && slug !== undefined && defaultSpread?.slug === slug ? defaultSpread : undefined);
  if (path.length === 2 && !spread) return null;
  return { category, spread };
}
