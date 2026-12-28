import type { Locale } from "@/lang";
import { apiV2Fetch, getV2GuestToken, saveV2AuthSession } from "@/lib/api";

type AuthResponse = {
  token_type: "Bearer";
  access_token: string;
  account: { id: string | number; is_registered?: boolean };
};

type AuthCredentials = { email: string; password: string };
type SocialCredentials = { provider: "google"; identity_token: string };
type AuthPayload = AuthCredentials | SocialCredentials;

function parseAuthResponse(value: unknown): AuthResponse | null {
  if (!value || typeof value !== "object") return null;
  const envelope = value as { data?: unknown };
  const data = envelope.data && typeof envelope.data === "object" ? envelope.data : value;
  const result = data as Partial<AuthResponse>;

  if (
    result.token_type !== "Bearer" ||
    typeof result.access_token !== "string" ||
    !result.access_token.trim() ||
    !result.account ||
    !["string", "number"].includes(typeof result.account.id) ||
    !String(result.account.id).trim()
  ) {
    return null;
  }

  return result as AuthResponse;
}

async function authorize(
  path: "/auth/login" | "/auth/register" | "/auth/social",
  payload: AuthPayload,
  locale: Locale,
): Promise<void> {
  await getV2GuestToken(locale);

  const response = await apiV2Fetch(path, {
    method: "POST",
    headers: { "Accept-Language": locale },
    body: JSON.stringify(payload),
    // A 401 here means invalid credentials, not an expired guest session.
    skipSessionClear: true,
  });

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const errorBody = body as { message?: unknown; errors?: Record<string, unknown> } | null;
    const fieldError = errorBody?.errors ? Object.values(errorBody.errors)[0] : null;
    const message =
      (typeof errorBody?.message === "string" && errorBody.message) ||
      (Array.isArray(fieldError) && typeof fieldError[0] === "string" ? fieldError[0] : null);
    throw new Error(message || undefined);
  }

  const auth = parseAuthResponse(body);
  if (!auth) throw new Error("Authentication returned an invalid response");

  saveV2AuthSession(
    auth.access_token,
    auth.account.id,
    auth.account.is_registered === false ? "guest" : "user",
  );
}

export function logIn(credentials: AuthCredentials, locale: Locale): Promise<void> {
  return authorize("/auth/login", credentials, locale);
}

export function signUp(credentials: AuthCredentials, locale: Locale): Promise<void> {
  return authorize("/auth/register", credentials, locale);
}

export function signInWithGoogle(identityToken: string, locale: Locale): Promise<void> {
  return authorize(
    "/auth/social",
    { provider: "google", identity_token: identityToken },
    locale,
  );
}
