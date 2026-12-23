import { isUrlLocale, locales, toLocale, toUrlLocale, type Locale, type UrlLocale } from "../lang/locales";
import { policyKeyFromSlug } from "./policies/catalog";

export { isUrlLocale, toLocale, toUrlLocale, urlLocales, type UrlLocale } from "../lang/locales";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function lowercaseKnownLocalePathname(pathname: string): string {
  const prefix = pathname.split("/")[1];
  const normalizedPrefix = prefix.toLowerCase();
  const urlLocale = normalizedPrefix === "uk" ? "ua" : normalizedPrefix;
  if (!isUrlLocale(urlLocale)) return pathname;
  const suffix = pathname.slice(prefix.length + 1);
  const normalizedPathname = `/${urlLocale}${suffix.toLowerCase()}`;
  return normalizedPathname === pathname ? pathname : normalizedPathname;
}

export function isUnsupportedLocalePrefix(value: string): boolean {
  return /^[a-z]{2}(?:-[a-z]{2})?$/i.test(value) && !isUrlLocale(value.toLowerCase()) && value.toLowerCase() !== "uk";
}

export function localizedHref(locale: Locale, path = "/"): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const prefix = toUrlLocale(locale);
  const normalized = path.replace(/^\/([a-z]{2})(?=\/|[?#]|$)/, (match, code) =>
    isUrlLocale(code) || code === "uk" ? "" : match)
    .replace(/^\/categories(?=\/|[?#]|$)/, "/tarot")
    .replace(/^\/terms-of-use(?=[?#]|$)/, `/policy/terms-of-use-${prefix}`)
    .replace(/^\/policy\/([^/?#]+)-([a-z]{2})(?=[?#]|$)/, (match, base, suffix) =>
      policyKeyFromSlug(`${base}-${suffix}`, suffix) ? `/policy/${base}-${prefix}` : match);
  return `/${prefix}${normalized === "/" ? "" : normalized.replace(/^\/(?=[?#])/, "")}`;
}

export function routeFromPath(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  const prefix = parts.shift() ?? "";
  if (!isUrlLocale(prefix)) return null;
  const locale = toLocale(prefix);
  const path = parts.map(part => { try { return decodeURIComponent(part); } catch { return part; } });
  if (!path.length) return { locale, kind: "home" as const, path: [], key: "home" };
  // The tarot card catalog has its own static route at /tarot/cards. Treating
  // "cards" as a category makes the language selector try to look it up in
  // the Sanity category catalog, where it does not exist.
  if (path[0] === "tarot" && path[1] === "cards") {
    return { locale, kind: "cards" as const, path: path.slice(2), key: path.join("/") };
  }
  if (path[0] === "articles" && path.length === 2) {
    return { locale, kind: "article" as const, path: path.slice(1), key: path[1] };
  }
  if (path[0] === "tarot" && path.length <= 3) {
    return { locale, kind: path.length === 1 ? "catalog" as const : "category" as const, path: path.slice(1), key: path.join("/") };
  }
  if (path.length === 2 && path[0] === "policy" && policyKeyFromSlug(path[1], prefix)) {
    return { locale, kind: "policy" as const, path: [], key: path[1] };
  }
  return null;
}

export function negotiateLocale(cookie: string | undefined, acceptLanguage: string | null): UrlLocale {
  if (cookie && isUrlLocale(cookie)) return cookie;
  const preferences = (acceptLanguage ?? "").split(",").map((entry, index) => {
    const [tag, ...parameters] = entry.trim().split(";");
    const quality = parameters.find(parameter => parameter.trim().startsWith("q="));
    return { tag: tag.toLowerCase().split("-")[0], quality: quality ? Number(quality.trim().slice(2)) : 1, index };
  }).filter(item => item.quality > 0 && item.quality <= 1).sort((a, b) => b.quality - a.quality || a.index - b.index);
  for (const { tag } of preferences) {
    if (tag === "uk") return "ua";
    if (isUrlLocale(tag)) return tag;
  }
  return "en";
}

export function languageAlternates(
  pathFor: (locale: Locale) => string | undefined,
  origin?: string,
): Record<string, string> {
  const links: Record<string, string> = {};
  for (const locale of locales) {
    const path = pathFor(locale);
    if (path) links[locale] = origin ? new URL(localizedHref(locale, path), origin).href : localizedHref(locale, path);
  }
  if (links.en) links["x-default"] = links.en;
  return links;
}

export function articleSlugBase(slug: string): string {
  const suffix = slug.slice(-2);
  return slug.at(-3) === "-" && isUrlLocale(suffix) ? slug.slice(0, -3) : slug;
}
