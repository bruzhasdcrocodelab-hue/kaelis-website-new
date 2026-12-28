import {
  API_BASE,
  API_V2_PROXY_BASE,
  API_V2_APP_BUILD,
  API_V2_APP_ID,
  API_V2_PLATFORM,
  API_V2_APP_VERSION,
  GUEST_TOKEN_TTL_MS,
  REQUEST_TIMEOUT_MS,
} from "./config/constants";
import type { Locale } from "@/lang";
const STORAGE_KEY = "kaelis.guest-session";
export const V2_STORAGE_KEY = "kaelis.guest-session.v2";
export const V2_SESSION_CHANGE_EVENT = "kaelis:v2-session-change";
const DEVICE_ID_KEY = "kaelis.device-id";
// The API supplies an opaque token with no expiry. This is a client retention policy.
const TOKEN_TTL_MS = GUEST_TOKEN_TTL_MS;

function notifyV2SessionChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(V2_SESSION_CHANGE_EVENT));
  }
}

export type V2AccountType = "guest" | "user";
type GuestSession = {
  token: string;
  expiresAt: number;
  guestId: string;
  accountType?: V2AccountType;
};

let pendingSession: Promise<string> | undefined;
let pendingV2Session: Promise<string> | undefined;

function readSession(key = STORAGE_KEY): GuestSession | null {
  const stored = window.localStorage.getItem(key);
  if (!stored) return null;

  try {
    const session = JSON.parse(stored) as GuestSession;
    if (
      typeof session?.token === "string" &&
      session.token.trim() &&
      typeof session.guestId === "string" && !!session.guestId.trim() &&
      (session.accountType === undefined || session.accountType === "guest" || session.accountType === "user") &&
      Number.isFinite(session.expiresAt) &&
      session.expiresAt > Date.now()
    ) {
      return session;
    }
  } catch {
    // Discard malformed storage just like an expired session.
  }
  window.localStorage.removeItem(key);
  return null;
}

function getV2DeviceId(): string {
  const stored = window.localStorage.getItem(DEVICE_ID_KEY);
  if (stored) return stored;
  const deviceId = window.crypto.randomUUID();
  window.localStorage.setItem(DEVICE_ID_KEY, deviceId);
  return deviceId;
}

async function createSession(): Promise<string> {
  const response = await fetch(`${API_BASE}/user/anonymous`, {
    method: "POST",
    headers: { Accept: "application/json" },
    cache: "no-store",
    // Protected previews require the site's access cookie as well.
    credentials: "same-origin",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Guest authorization failed (${response.status})`);
  }

  const body = await response.json();
  if (
    body?.data?.token_type !== "Bearer" ||
    typeof body.data.access_token !== "string" ||
    !body.data.access_token.trim() ||
    !["string", "number"].includes(typeof body.data.guest?.id) ||
    !String(body.data.guest.id).trim()
  ) {
    throw new Error("Guest authorization returned an invalid token");
  }

  const session: GuestSession = {
    token: body.data.access_token,
    guestId: String(body.data.guest.id),
    expiresAt: Date.now() + TOKEN_TTL_MS,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return session.token;
}

function getBrowserLocale(): Locale {
  const language = window.navigator?.language.toLowerCase() ?? "en";
  const supportedLocales: Locale[] = ["en", "ru", "uk", "es", "pl", "de", "fr"];
  return supportedLocales.find((locale) => language.startsWith(locale)) ?? "en";
}

function getBrowserOsName(): string {
  const { platform, userAgent, maxTouchPoints } = window.navigator;
  if (/android/i.test(userAgent)) return "Android";
  if (/iPhone|iPad|iPod/i.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1)) return "iOS";
  if (/Win/i.test(platform)) return "Windows";
  if (/Mac/i.test(platform)) return "macOS";
  if (/Linux/i.test(platform)) return "Linux";
  return "unknown";
}

async function createV2SessionForLocale(locale: Locale): Promise<string> {
  const deviceId = getV2DeviceId();
  const response = await fetch(`${API_BASE}/session/bootstrap`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Accept-Language": locale,
      "X-Platform": API_V2_PLATFORM,
      "X-Device-Id": deviceId,
      "X-App-Id": API_V2_APP_ID,
      "X-App-Build": API_V2_APP_BUILD,
      "X-App-Version": API_V2_APP_VERSION,
    },
    body: JSON.stringify({
      os_name: getBrowserOsName(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      locale,
    }),
    cache: "no-store",
    // Protected previews require the site's access cookie as well.
    credentials: "same-origin",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Guest authorization failed (${response.status})`);
  }

  const body = await response.json();
  if (
    body?.token_type !== "Bearer" ||
    typeof body.access_token !== "string" ||
    !body.access_token.trim() ||
    !["string", "number"].includes(typeof body.account?.id) ||
    !String(body.account.id).trim()
  ) {
    throw new Error("Guest authorization returned an invalid token");
  }

  const session: GuestSession = {
    token: body.access_token,
    guestId: String(body.account.id),
    expiresAt: Date.now() + TOKEN_TTL_MS,
    accountType: "guest",
  };
  window.localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(session));
  notifyV2SessionChange();
  return session.token;
}

/** Browser-only. Shared by startup and API calls, including concurrent callers. */
export async function getGuestToken(): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error("Guest authorization requires a browser");
  }
  const session = readSession();
  if (session) return session.token;

  if (!pendingSession) {
    const initialize = async () => readSession()?.token ?? createSession();
    // Also avoid creating two guests when multiple tabs open simultaneously.
    const initializeWithLock = async (): Promise<string> => {
      if (window.navigator?.locks) {
        return await window.navigator.locks.request(STORAGE_KEY, initialize);
      }
      return initialize();
    };
    pendingSession = initializeWithLock().finally(() => {
      pendingSession = undefined;
    });
  }
  return pendingSession;
}

/** v2 bootstrap session; keep separate until the remaining API routes move to v2. */
export async function getV2GuestToken(locale?: Locale): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error("Guest authorization requires a browser");
  }
  const sessionLocale = locale ?? getBrowserLocale();
  const session = readSession(V2_STORAGE_KEY);
  if (session) return session.token;

  if (!pendingV2Session) {
    const initialize = async () => readSession(V2_STORAGE_KEY)?.token ?? createV2SessionForLocale(sessionLocale);
    const initializeWithLock = async (): Promise<string> => {
      if (window.navigator?.locks) {
        return await window.navigator.locks.request(V2_STORAGE_KEY, initialize);
      }
      return initialize();
    };
    pendingV2Session = initializeWithLock().finally(() => {
      pendingV2Session = undefined;
    });
  }
  return pendingV2Session;
}

/** v2 requests use the v2 guest token and the same platform headers as bootstrap. */
export type ApiV2RequestInit = RequestInit & { skipSessionClear?: boolean };
export async function apiV2Fetch(path: string, init: ApiV2RequestInit = {}): Promise<Response> {
  if (!path.startsWith("/") || path.startsWith("//") || /[\\#]/.test(path)) {
    throw new Error("Expected a relative v2 API path");
  }
  const { skipSessionClear = false, ...requestInit } = init;
  const url = new URL(`${API_V2_PROXY_BASE}${path}`, window.location.origin);
  if (!url.pathname.startsWith(`${API_V2_PROXY_BASE}/`)) {
    throw new Error("API path must stay within the v2 API");
  }
  const token = await getV2GuestToken();
  const headers = new Headers(requestInit.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("X-Platform", API_V2_PLATFORM);
  headers.set("X-Device-Id", getV2DeviceId());
  headers.set("X-App-Id", API_V2_APP_ID);
  headers.set("X-App-Build", API_V2_APP_BUILD);
  headers.set("X-App-Version", API_V2_APP_VERSION);

  const response = await fetch(`${url.pathname}${url.search}`, {
    ...requestInit,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!skipSessionClear && response.status === 401 && readSession(V2_STORAGE_KEY)?.token === token) {
    window.localStorage.removeItem(V2_STORAGE_KEY);
    notifyV2SessionChange();
  }
  return response;
}

export async function getGuestSession(): Promise<GuestSession> {
  await getGuestToken();
  const session = readSession();
  if (!session) throw new Error("Guest session unavailable");
  return session;
}

export async function getV2GuestSession(): Promise<GuestSession> {
  await getV2GuestToken();
  const session = readSession(V2_STORAGE_KEY);
  if (!session) throw new Error("v2 guest session unavailable");
  return session;
}

/** Replace the v2 guest token after login or registration. */
export function saveV2AuthSession(
  token: string,
  accountId: string | number,
  accountType: V2AccountType,
): void {
  if (!token.trim() || !String(accountId).trim()) {
    throw new Error("Invalid v2 auth session");
  }

  const session: GuestSession = {
    token,
    guestId: String(accountId),
    expiresAt: Date.now() + TOKEN_TTL_MS,
    accountType,
  };
  window.localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(session));
  notifyV2SessionChange();
}

export function getV2AccountType(): V2AccountType | null {
  if (typeof window === "undefined") return null;
  return readSession(V2_STORAGE_KEY)?.accountType ?? null;
}

export async function resolveV2AccountType(
  locale: Locale,
  forceRefresh = false,
): Promise<V2AccountType> {
  const knownType = getV2AccountType();
  if (knownType && !forceRefresh) return knownType;

  await getV2GuestToken(locale);
  const bootstrappedType = getV2AccountType();
  if (bootstrappedType && !forceRefresh) return bootstrappedType;

  const response = await apiV2Fetch("/account", {
    headers: { "Accept-Language": locale },
  });
  if (response.status === 401) {
    await getV2GuestToken(locale);
    return "guest";
  }
  if (!response.ok) throw new Error(`Account lookup failed (${response.status})`);

  const body = await response.json() as { data?: unknown };
  const data = body?.data && typeof body.data === "object" ? body.data : body;
  const wrappedAccount = (data as { account?: unknown }).account;
  const account = wrappedAccount && typeof wrappedAccount === "object" ? wrappedAccount : data;
  const isRegistered = (account as { is_registered?: unknown }).is_registered;
  if (typeof isRegistered !== "boolean") throw new Error("Account response is invalid");

  const accountType: V2AccountType = isRegistered ? "user" : "guest";
  const session = readSession(V2_STORAGE_KEY);
  if (session) {
    window.localStorage.setItem(V2_STORAGE_KEY, JSON.stringify({ ...session, accountType }));
    notifyV2SessionChange();
  }
  return accountType;
}

export type V2ReadingAccess = {
  accountType: V2AccountType;
  hasActivePlan: boolean;
};

/** Read the server's account and subscription access before starting a Tarot reading. */
export async function resolveV2ReadingAccess(locale: Locale): Promise<V2ReadingAccess> {
  const response = await apiV2Fetch("/account", {
    headers: { "Accept-Language": locale },
  });
  if (response.status === 401) return { accountType: "guest", hasActivePlan: false };
  if (!response.ok) {
    throw new Error(`Account access lookup failed (${response.status})`);
  }

  const body = await response.json() as { data?: unknown };
  const data = body?.data && typeof body.data === "object" ? body.data : body;
  const wrappedAccount = (data as { account?: unknown }).account;
  const account = wrappedAccount && typeof wrappedAccount === "object" ? wrappedAccount : data;
  const registered = (account as { is_registered?: unknown }).is_registered;
  if (typeof registered !== "boolean") throw new Error("Account response is invalid");

  const access = (account as { access?: unknown }).access;
  const active = access && typeof access === "object"
    ? (access as { subscription_active?: unknown }).subscription_active
    : undefined;
  if (registered && typeof active !== "boolean") throw new Error("Account access response is invalid");

  return {
    accountType: registered ? "user" : "guest",
    hasActivePlan: registered && active === true,
  };
}

/** Relative Kaelis API paths only; returns the Response for the caller to handle. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!path.startsWith("/") || path.startsWith("//") || /[\\#]/.test(path)) {
    throw new Error("Expected a relative Kaelis API path");
  }
  const url = new URL(`${API_BASE}${path}`, window.location.origin);
  if (!url.pathname.startsWith(`${API_BASE}/`)) {
    throw new Error("API path must stay within the Kaelis API");
  }
  const token = await getGuestToken();
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${url.pathname}${url.search}`, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (response.status === 401 && readSession()?.token === token) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  // Do not replay potentially mutating requests. The next call obtains a new token.
  return response;
}
