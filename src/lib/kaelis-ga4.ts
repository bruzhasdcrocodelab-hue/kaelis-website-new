// Client helpers for the site's existing Google tag. This module never loads
// the tag, changes consent, or includes question and result content.
export const KAELIS_GA_ID = "G-B6EK9NFKV5";

export type ReadingAnalyticsMeta = {
  category_id: string | number;
  spread_id: string | number;
  locale: string;
};

type EventName =
  | "tarot_question_submit"
  | "tarot_reading_complete"
  | "tarot_result_view"
  | "tarot_result_reopen";

type GoogleTag = (command: "event", name: EventName, params: Record<string, unknown>) => void;
export type OnVisible = () => boolean;

let debugEnabled: boolean | undefined;

export function gaDebugParams(granted: boolean): { debug_mode?: true } {
  if (typeof window === "undefined") return {};
  debugEnabled ??= new URLSearchParams(window.location.search).get("kaelis_debug") === "1";
  return granted === true && debugEnabled ? { debug_mode: true } : {};
}

function makeSender(meta: ReadingAnalyticsMeta, consentNow: () => boolean) {
  const { category_id, spread_id, locale } = meta;
  const used = new Set<EventName>();
  return (name: EventName): boolean => {
    if (used.has(name)) return false;
    used.add(name);
    if (typeof window === "undefined") return false;
    try {
      const w = window as unknown as { gtag?: GoogleTag };
      if (consentNow() !== true || typeof w.gtag !== "function") return false;
      if (!/^\d{1,10}$/.test(String(category_id)) ||
          !/^\d{1,10}$/.test(String(spread_id)) ||
          !/^[a-z]{2,3}(-[a-zA-Z]{2,4})?$/.test(locale)) return false;
      w.gtag("event", name, {
        send_to: KAELIS_GA_ID,
        category_id: String(category_id),
        spread_id: String(spread_id),
        locale,
        ...gaDebugParams(true),
      });
      return true;
    } catch {
      // Analytics failures must not interrupt a tarot reading.
      return false;
    }
  };
}

export function startReading(meta: ReadingAnalyticsMeta, consentNow: () => boolean) {
  const send = makeSender(meta, consentNow);
  send("tarot_question_submit");
  return {
    complete(): OnVisible {
      send("tarot_reading_complete");
      return () => send("tarot_result_view");
    },
  };
}

export function reopenReading(meta: ReadingAnalyticsMeta, consentNow: () => boolean): OnVisible {
  const send = makeSender(meta, consentNow);
  return () => send("tarot_result_reopen");
}

export function observeResult(element: HTMLElement, onVisible: OnVisible): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  let live = true;
  let inView = false;
  const observer = new IntersectionObserver(entries => {
    const last = entries[entries.length - 1];
    inView = !!last && last.isIntersecting && last.intersectionRatio >= 0.5;
    check();
  }, { threshold: 0.5 });
  function stop() {
    live = false;
    observer.disconnect();
    document.removeEventListener("visibilitychange", check);
  }
  function check() {
    if (!live || !inView || document.visibilityState !== "visible") return;
    stop();
    onVisible();
  }
  document.addEventListener("visibilitychange", check);
  observer.observe(element);
  return stop;
}
