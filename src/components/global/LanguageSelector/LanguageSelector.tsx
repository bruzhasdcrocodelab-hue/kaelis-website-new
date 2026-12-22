"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { createPortal } from "react-dom";
import dropdownStyles from "../Header/HeaderDropdown.module.css";
import type { Locale } from "@/lang";
import { languageNames, locales, toUrlLocale } from "@/lang/locales";
import { usePathname, useRouter } from "next/navigation";
import { localizedHref, routeFromPath } from "@/lib/routing";
import { prepareLocaleSwitch } from "@/lib/tarot/readingSession";
import BottomSheetSelect from "@/components/global/BottomSheetSelect";
import styles from "./LanguageSelector.module.css";

export interface LanguageSelectorProps {
  locale: Locale;
}

const MOBILE_QUERY = "(max-width: 768px)";
const DROPDOWN_WIDTH = 156;

const noop = () => () => {};

/** SSR-safe: false on the server, true once mounted in the browser. */
function useIsClient() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
}

/** Tracks a media query, SSR-safe (starts false, corrects on mount). */
function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, [query]);

  return matches;
}

export default function LanguageSelector({
  locale,
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const queuedSelection = useRef<{ locale: Locale; pathname: string } | null>(null);
  const menuId = useId();
  const isClient = useIsClient();
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [left, setLeft] = useState(0);

  const expanded = open && !isMobile;

  const reposition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    setLeft(Math.max(8, Math.min(rect.left + (rect.width - DROPDOWN_WIDTH) / 2, window.innerWidth - DROPDOWN_WIDTH - 8)));
  }, []);

  useLayoutEffect(() => {
    if (!expanded) return;
    reposition();
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [expanded, reposition]);

  useEffect(() => {
    if (!open || isMobile) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (
        !wrapperRef.current?.contains(target) &&
        !dropdownRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isMobile]);

  function handleSelect(next: Locale) {
    setOpen(false);
    if (next === locale || pending || queuedSelection.current) return;

    if (isMobile) {
      queuedSelection.current = { locale: next, pathname };
      return;
    }

    switchLocale(next);
  }

  function handleSheetExit() {
    const selection = queuedSelection.current;
    queuedSelection.current = null;
    if (selection?.pathname === pathname) {
      switchLocale(selection.locale);
    }
  }

  function switchLocale(next: Locale) {
    if (window.location.pathname !== pathname) return;
    const route = routeFromPath(pathname);
    const targetLink = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${next}"]`);
    let targetPath = pathname;
    if (route?.kind === "article" || route?.kind === "category" || (route?.kind === "cards" && route.path.length)) {
      const hub = route.kind === "article" ? "/articles" : route.kind === "cards" ? "/tarot/cards" : "/tarot";
      targetPath = targetLink ? new URL(targetLink.href).pathname : hub;
    }
    const target = localizedHref(next, targetPath);
    prepareLocaleSwitch();
    startTransition(() => {
      router.push(target + window.location.search + window.location.hash, { scroll: false });
    });
  }

  return (
    <div
      className={styles.wrapper}
      ref={wrapperRef}
      data-header-dropdown-open={expanded || undefined}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={pending}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        className={`${styles.trigger} ${expanded ? styles.triggerOpen : ""}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={`font-instrument-sm-emphasized ${styles.triggerLabel}`}>
          {toUrlLocale(locale).toUpperCase()}
        </span>
        <span className={styles.chevronWrap}>
          <span
            className={styles.chevron}
            style={{
              maskImage: "url(/icons/chevron-down.svg)",
              WebkitMaskImage: "url(/icons/chevron-down.svg)",
            }}
            aria-hidden
          />
        </span>
      </button>

      {isClient &&
        createPortal(
          <div
            id={menuId}
            ref={dropdownRef}
            className={`${dropdownStyles.dropdown} ${styles.dropdown}`}
            role="listbox"
            data-open={expanded || undefined}
            style={{
              left: `${left}px`,
              backdropFilter: "blur(25px)",
              WebkitBackdropFilter: "blur(25px)",
            }}
          >
            <span className={styles.dropdownGlow} aria-hidden />
            {locales.map((item, index) => {
              const isActive = item === locale;
              return (
                <div key={item} className={styles.optionGroup}>
                  {index > 0 && <div className={styles.divider} aria-hidden />}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={`font-instrument-base ${styles.option} ${
                      isActive ? styles.optionActive : ""
                    }`}
                    onClick={() => handleSelect(item)}
                  >
                    <span lang={item}>{languageNames[item]}</span>
                  </button>
                </div>
              );
            })}
          </div>,
          document.body
        )}

      {isClient && (
        <BottomSheetSelect<Locale>
          open={open && isMobile}
          onClose={() => setOpen(false)}
          onExitComplete={handleSheetExit}
          options={locales.map((item) => ({
            value: item,
            label: languageNames[item],
          }))}
          selectedValue={locale}
          onSelect={handleSelect}
        />
      )}
    </div>
  );
}
