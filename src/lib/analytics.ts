import { routeFromPath } from "./routing";

type AnalyticsParameter = string | number | boolean;
type AnalyticsParameters = Record<string, AnalyticsParameter>;
const pendingEvents: [name: string, parameters: AnalyticsParameters][] = [];
const ATTRIBUTION_PARAMETERS = new Set([
  "utm_id",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "dclid",
  "gbraid",
  "wbraid",
]);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function sendAnalyticsEvent(name: string, parameters: AnalyticsParameters) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") {
    window.gtag("event", name, parameters);
  } else {
    pendingEvents.push([name, parameters]);
  }
}

export function flushAnalyticsEvents() {
  if (typeof window.gtag !== "function") return;
  for (const [name, parameters] of pendingEvents.splice(0)) {
    window.gtag("event", name, parameters);
  }
}

function safePageLocation(pathname = window.location.pathname) {
  const search = new URLSearchParams();
  new URLSearchParams(window.location.search).forEach((value, key) => {
    if (ATTRIBUTION_PARAMETERS.has(key)) search.append(key, value);
  });
  const query = search.toString();
  return `${window.location.origin}${pathname}${query ? `?${query}` : ""}`;
}

export function trackEvent(name: string, parameters: AnalyticsParameters = {}) {
  if (typeof window === "undefined") return;
  sendAnalyticsEvent(name, { ...parameters, page_location: safePageLocation() });
}

export function trackRoute(pathname: string) {
  if (typeof window === "undefined") return;
  const route = routeFromPath(pathname);
  if (!route) return;
  if (route.kind === "catalog") {
    trackEvent("view_tarot_catalog", { locale: route.locale });
    return;
  }
  if (route.kind !== "category") return;
  const [categorySlug, spreadSlug] = route.path;
  trackEvent(spreadSlug ? "view_tarot_spread" : "view_tarot_category", {
    locale: route.locale,
    category_slug: categorySlug,
    ...(spreadSlug ? { spread_slug: spreadSlug } : {}),
  });
}
