import Echo from "laravel-echo";
import Pusher from "pusher-js";
import type { ChannelAuthorizationHandler } from "pusher-js";
import { API_V2_PROXY_BASE, REQUEST_TIMEOUT_MS, SOCKET_TIMEOUT_MS } from "../config/constants";
import { BACKEND_API_V2_BASE, BACKEND_ORIGIN } from "../config/env";
import type { Locale } from "@/lang";
import { apiV2Fetch, getV2GuestSession } from "../api";
import { record, TarotError } from "./reading";

type WebSocketConfiguration = {
  key: string;
  host: string;
  port: number;
  force_tls: boolean;
  auth: string;
  channel_prefix: string;
  event: string;
};
type ChannelAuthorizationData = { auth: string; channel_data?: string; shared_secret?: string };

export type AnswerEvent = {
  id?: number;
  type?: string;
  occurred_at?: string;
  data?: Record<string, unknown>;
};

async function loadWebSocketConfiguration(locale: Locale, signal: AbortSignal): Promise<WebSocketConfiguration> {
  const response = await apiV2Fetch("/configuration", {
    headers: { "Accept-Language": locale },
    signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new TarotError(body?.message || `Request failed (${response.status})`, response.status, body);
  }
  const config = record(record(record(body).data).web_socket);
  if (
    typeof config.key !== "string" || !config.key ||
    typeof config.host !== "string" || !config.host ||
    typeof config.port !== "number" || !Number.isInteger(config.port) || config.port < 1 || config.port > 65535 ||
    typeof config.force_tls !== "boolean" ||
    typeof config.auth !== "string" || !config.auth ||
    typeof config.channel_prefix !== "string" || !/^[a-zA-Z0-9._-]+$/.test(config.channel_prefix) ||
    typeof config.event !== "string" || !/^[a-zA-Z0-9._-]+$/.test(config.event)
  ) throw new TarotError("WebSocket configuration unavailable");
  return config as WebSocketConfiguration;
}

function authorizeEndpoint(value: string): string {
  const base = new URL(BACKEND_API_V2_BASE);
  const expectedPath = `${base.pathname.replace(/\/$/, "")}/broadcasting/auth`;
  if (value === "/broadcasting/auth" || value === "broadcasting/auth") return "/broadcasting/auth";
  let url: URL;
  try {
    url = new URL(value, BACKEND_ORIGIN);
  } catch {
    throw new TarotError("Invalid WebSocket authorization endpoint");
  }
  if (url.origin !== BACKEND_ORIGIN || url.pathname !== expectedPath || url.search || url.hash || url.username || url.password) {
    throw new TarotError("Invalid WebSocket authorization endpoint");
  }
  return "/broadcasting/auth";
}

function createChannelAuthorizer(endpoint: string, locale: Locale): ChannelAuthorizationHandler {
  return ({ socketId, channelName }, callback) => {
    apiV2Fetch(endpoint, {
      method: "POST",
      headers: { "Accept-Language": locale },
      body: JSON.stringify({ socket_id: socketId, channel_name: channelName }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      skipSessionClear: true,
    }).then(async response => {
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new TarotError(body?.message || `Channel authorization failed (${response.status})`, response.status, body);
      const data = record(body);
      if (
        typeof data.auth !== "string" || !data.auth ||
        (data.channel_data !== undefined && typeof data.channel_data !== "string") ||
        (data.shared_secret !== undefined && typeof data.shared_secret !== "string")
      ) throw new TarotError("Invalid WebSocket authorization response");
      callback(null, data as ChannelAuthorizationData);
    }).catch(error => callback(error instanceof Error ? error : new Error("Channel authorization failed"), null));
  };
}

export async function connectReadingSocket(locale: Locale, signal: AbortSignal,
  onAnswer: (event: AnswerEvent) => void, onReconnect: () => void, onDisconnect: () => void,
): Promise<() => void> {
  const [session, config] = await Promise.all([getV2GuestSession(), loadWebSocketConfiguration(locale, signal)]);
  const authEndpoint = authorizeEndpoint(config.auth);
  signal.throwIfAborted();
  const channelName = `${config.channel_prefix}${session.guestId}`;
  const pusher = new Pusher(config.key, {
    cluster: "",
    wsHost: config.host,
    wsPort: config.port,
    wssPort: config.port,
    forceTLS: config.force_tls,
    enabledTransports: ["ws", "wss"],
    disableStats: true,
    channelAuthorization: {
      transport: "ajax",
      endpoint: `${API_V2_PROXY_BASE}${authEndpoint}`,
      customHandler: createChannelAuthorizer(authEndpoint, locale),
    },
  });
  const echo = new Echo({ broadcaster: "reverb", Pusher, key: config.key, client: pusher, withoutInterceptors: true,
  });
  let connected = false;
  let closed = false;
  let rejectReady: (error: Error) => void = () => {};
  const close = () => { if (closed) return; closed = true; echo.disconnect(); signal.removeEventListener("abort", abort); };
  const abort = () => { rejectReady(new DOMException("Aborted", "AbortError")); close(); };
  signal.addEventListener("abort", abort, { once: true });
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new TarotError("WebSocket subscription timed out")), SOCKET_TIMEOUT_MS);
      rejectReady = (error) => { clearTimeout(timeout); reject(error); };
      echo.private(channelName)
        .listen(`.${config.event}`, (event: AnswerEvent) => { if (!closed) onAnswer(event); })
        .subscribed(() => {
          clearTimeout(timeout);
          if (connected) onReconnect();
          connected = true;
          resolve();
        })
        .error(() => { if (connected) onDisconnect(); else rejectReady(new TarotError("WebSocket authorization failed")); });
      echo.connector.pusher.connection.bind("disconnected", () => { if (connected && !closed) onDisconnect(); });
      echo.connector.pusher.connection.bind("unavailable", () => { if (connected && !closed) onDisconnect(); });
      echo.connector.pusher.connection.bind("error", () => { if (connected && !closed) onDisconnect(); });
    });
    return close;
  } catch (error) { close(); throw error; }
}
