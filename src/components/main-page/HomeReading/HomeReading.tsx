"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import type { Dictionary, Locale } from "@/lang";
import { useAllSpreads, useCategories, useSpreads } from "@/components/categories/CatalogProvider";
import CategoryTopBlock, { type CategoryTopBlockProps } from "@/components/categories-page/CategoryTopBlock";
import { useReadingNavigation } from "@/components/reading/ReadingNavigationProvider";
import HeroCardsSection from "@/components/main-page/HeroCardsSection";
import { cardCount, type CatalogState } from "@/lib/categories/catalog";
import { HOME_CARDS, type HomeCardSlug } from "@/lib/tarot/homeCards";
import styles from "./HomeReading.module.css";
import { scrollToCards } from "./scrollToCards";
import { clearHomeSession, completeLocaleSwitch, getHomeSession, isLocaleSwitchPending, setHomeSession } from "@/lib/tarot/readingSession";

const MOBILE_QUERY = "(max-width: 768px)";
const subscribeViewport = (listener: () => void) => {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};
const mobileSnapshot = () => window.matchMedia(MOBILE_QUERY).matches;
const serverSnapshot = () => false;
type Selection = { slug: HomeCardSlug; session: number; opening: number };

// Preserve the current reading while the same selection's translations load.
function useLastSuccess<T>(state: CatalogState<T>, scope?: string) {
  const [last, setLast] = useState({ state, scope });
  if (scope !== last.scope || (state.status === "success" && state !== last.state)) setLast({ state, scope });
  return state.status === "success" || scope !== last.scope ? state : last.state;
}

function ReadingSession({ slug, dictionary, locale, present, sessionKey, effectsActive }: {
  slug: HomeCardSlug; dictionary: Dictionary; locale: Locale; present: boolean; sessionKey: number; effectsActive: boolean;
}) {
  const mapping = HOME_CARDS[slug];
  const categoryRequest = useCategories();
  const categories = useLastSuccess(categoryRequest.state);
  const category = categories.status === "success" ? categories.data.find(item => item.slug === mapping.category) : undefined;
  const spreadRequest = useSpreads(category?.id);
  const spreads = useLastSuccess(spreadRequest.state, category?.id);
  const categorySpread = spreads.status === "success" ? spreads.data.find(item => item.slug === mapping.spread) : undefined;
  const allSpreadsRequest = useAllSpreads(Boolean(category && spreads.status === "success" && !categorySpread));
  const allSpreads = useLastSuccess(allSpreadsRequest.state, category?.id);
  const spread = categorySpread ?? (allSpreads.status === "success" ? allSpreads.data.find(item => item.slug === mapping.spread) : undefined);
  const count = spread ? cardCount(spread) : null;
  const status: "loading" | "error" | "notFound" = categoryRequest.state.status !== "success" ? categoryRequest.state.status
    : !category ? "notFound" : spreadRequest.state.status !== "success" ? spreadRequest.state.status
    : !categorySpread && allSpreadsRequest.state.status !== "success" ? allSpreadsRequest.state.status
    : !spread ? "notFound" : "error";
  const retry = categoryRequest.state.status === "error" ? categoryRequest.retry
    : spreadRequest.state.status === "error" ? spreadRequest.retry : allSpreadsRequest.retry;
  const ready = category && spread && count !== null;
  const catalogStatus: CategoryTopBlockProps["catalogStatus"] = ready
    ? categoryRequest.state.status === "error" || spreadRequest.state.status === "error" || allSpreadsRequest.state.status === "error" ? { status: "error" as const, retry } : undefined
    : { status, retry };
  return (
    <CategoryTopBlock sessionKey={sessionKey} dictionary={dictionary.categoryPage.topBlock} locale={locale}
    categoryLabel={dictionary.cards[mapping.label]} categoryId={category?.id ?? ""} spreadId={spread?.id ?? ""} effectsActive={effectsActive}
      maxSelectableCards={count ?? 0} sessionActive={present && Boolean(ready)} embedded
      catalogStatus={catalogStatus} />
  );
}

function ReadingPanel({ selection, dictionary, locale, mobile, effectsActive, onExpanded, onEntranceComplete }: {
  selection: Selection; dictionary: Dictionary; locale: Locale; mobile: boolean;
  effectsActive: boolean; onExpanded: () => void; onEntranceComplete: () => void;
}) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  const [height, setHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const measure = () => {
      const nextHeight = content.getBoundingClientRect().height;
      if (content.querySelector("#category-top-block")) setHeight(nextHeight);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    measure();
    return () => observer.disconnect();
  }, [contentRef]);
  const duration = reduced ? 0 : present ? 0.65 : 0.45;
  const transition = { duration, ease: [0.4, 0, 0.2, 1] as const };
  return (
    <motion.div className={styles.reading} inert={!present} aria-hidden={!present}
      initial={{ height: mobile ? 520 : 0 }} animate={{ height: height || (mobile ? 520 : 470) }}
      exit={{ height: mobile ? 520 : 0 }} transition={transition}
      onAnimationComplete={() => { if (present) { onExpanded(); onEntranceComplete(); } }}>
      <motion.div ref={contentRef} className={styles.readingContent}
        initial={{ y: mobile ? "100%" : 24, opacity: mobile ? 1 : 0 }}
        animate={{ y: 0, opacity: 1 }} exit={{ y: mobile ? "100%" : 24, opacity: mobile ? 1 : 0 }}
        transition={transition}>
        {/* Only the session resets on card changes; the animated panel stays mounted. */}
        <ReadingSession slug={selection.slug} sessionKey={selection.session} dictionary={dictionary} locale={locale} present={present} effectsActive={effectsActive} />
      </motion.div>
    </motion.div>
  );
}

export default function HomeReading({ dictionary, locale, children }: {
  dictionary: Dictionary;
  locale: Locale;
  children: React.ReactNode;
}) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [pendingSlug, setPendingSlug] = useState<HomeCardSlug | null>(null);
  const [entranceComplete, setEntranceComplete] = useState(false);
  const [sessionRestored, setSessionRestored] = useState(false);
  const session = useRef(0);
  const opening = useRef(0);
  const [exiting, setExiting] = useState(false);
  const navigation = useReadingNavigation();
  const { state: categories } = useCategories();
  const pendingCatalogAnchor = useRef(false);
  const onCloseStart = useRef<(() => void | Promise<void>) | null>(null);
  const mobile = useSyncExternalStore(subscribeViewport, mobileSnapshot, serverSnapshot);
  const reduced = useReducedMotion();
  const open = selection !== null || exiting;
  const activeScroll = useRef<ReturnType<typeof scrollToCards>>(undefined);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const restored = getHomeSession();
      if (restored) {
        session.current = restored.session;
        opening.current = restored.opening;
        setEntranceComplete(restored.entranceComplete);
        setSelection({ slug: restored.slug, session: restored.session, opening: restored.opening });
      } else {
        completeLocaleSwitch();
      }
      setSessionRestored(true);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!sessionRestored) return;
    setHomeSession(selection ? { ...selection, entranceComplete } : null);
  }, [selection, entranceComplete, sessionRestored]);
  useEffect(() => () => {
    if (isLocaleSwitchPending()) return;
    clearHomeSession();
  }, []);
  useEffect(() => {
    if (window.location.hash !== "#top-block" || selection) {
      pendingCatalogAnchor.current = false;
      return;
    }
    if (categories.status !== "loading") {
      if (pendingCatalogAnchor.current && categories.status === "success") {
        document.getElementById("top-block")?.scrollIntoView({ behavior: "smooth" });
      }
      pendingCatalogAnchor.current = false;
      return;
    }
    pendingCatalogAnchor.current = true;
    const cancel = () => { pendingCatalogAnchor.current = false; };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    events.forEach(event => window.addEventListener(event, cancel, { passive: true }));
    return () => events.forEach(event => window.removeEventListener(event, cancel));
  }, [categories.status, selection]);
  useEffect(() => () => activeScroll.current?.cancel(), []);
  useLayoutEffect(() => {
    if (!mobile || !open) return;
    return navigation?.registerHomeReturn(proceed => {
      activeScroll.current?.cancel();
      if (!selection) { void proceed(); return; }
      onCloseStart.current = proceed;
      setExiting(true);
      setSelection(null);
    });
  }, [mobile, open, selection, navigation]);
  useLayoutEffect(() => {
    if (selection || !onCloseStart.current) return;
    const proceed = onCloseStart.current;
    onCloseStart.current = null;
    void proceed();
  }, [selection]);
  function startSession(slug: HomeCardSlug) {
    setPendingSlug(null);
    activeScroll.current = scrollToCards(Boolean(reduced), true);
    session.current += 1;
    if (!selection) {
      opening.current += 1;
      setEntranceComplete(false);
    }
    setSelection({ slug, session: session.current, opening: opening.current });
  }
  function select(slug: HomeCardSlug) {
    if (pendingSlug) return;
    if (selection?.slug === slug) {
      navigation?.reset();
      activeScroll.current?.cancel();
      setExiting(true);
      setSelection(null);
    } else if (navigation) {
      setPendingSlug(slug);
      navigation.request(() => startSession(slug), "switch", () => setPendingSlug(null));
    } else {
      startSession(slug);
    }
  }
  return (
    <>
      <HeroCardsSection heroDictionary={dictionary.hero} cardsDictionary={dictionary.cards}
        selectedSlug={selection?.slug ?? null} pendingSlug={pendingSlug} onCardSelect={select} />
      <div className={styles.panels} data-home-panels>
        <AnimatePresence mode="wait" onExitComplete={() => setExiting(false)}>
          {selection && <ReadingPanel key={selection.opening} selection={selection} dictionary={dictionary} locale={locale} mobile={mobile} effectsActive={entranceComplete}
            onExpanded={() => activeScroll.current?.finish()} onEntranceComplete={() => setEntranceComplete(true)} />}
        </AnimatePresence>
        <div id="top-block" className={styles.promo} data-home-promo inert={mobile && open}>
          {children}
        </div>
      </div>
    </>
  );
}
