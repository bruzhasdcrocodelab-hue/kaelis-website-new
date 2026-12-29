"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "@/components/reading/ReadingLink";
import type { Dictionary, Locale } from "@/lang";
import { useCategories } from "@/components/categories/CatalogProvider";
import CatalogStatus from "@/components/categories/CatalogStatus";
import { categoryHref } from "@/lib/categories/catalog";
import { useAuthModal } from "@/components/global/AuthModal/AuthModalContext";
import styles from "./MobileMenu.module.css";

export interface MobileMenuProps {
  dictionary: Dictionary["header"];
  locale: Locale;
}

const noop = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
}

export default function MobileMenu({ dictionary, locale }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const [spreadsOpen, setSpreadsOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(0);
  const isClient = useIsClient();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { state, retry } = useCategories();
  const { openAuth } = useAuthModal();
  const categories = state.status === "success" ? state.data : [];

  useEffect(() => {
    if (!open) return;

    function updatePosition() {
      const button = wrapperRef.current?.getBoundingClientRect();
      if (button) setMenuTop(button.bottom + 8);
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (
        !wrapperRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
        setSpreadsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setSpreadsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function closeMenu() {
    setOpen(false);
    setSpreadsOpen(false);
  }

  function toggleMenu() {
    setOpen((value) => {
      if (value) {
        setSpreadsOpen(false);
      } else {
        const button = wrapperRef.current?.getBoundingClientRect();
        if (button) setMenuTop(button.bottom + 8);
      }
      return !value;
    });
  }

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={dictionary.nav.tarotSpreads}
        className={`${styles.toggle} ${open ? styles.toggleActive : ""}`}
        onClick={toggleMenu}
        style={{
          backdropFilter: open ? "blur(var(--blur-panel))" : "none",
          WebkitBackdropFilter: open ? "blur(var(--blur-panel))" : "none",
        }}
      >
        {/* <span className={styles.toggleIcon} /> */}
        <span className={`${styles.toggleIcon} ${open ? styles.toggleIconActive : ""}`} />
      </button>
      {open &&
        isClient &&
        createPortal(
          <div
            ref={menuRef}
            className={styles.menu}
            role="menu"
            style={{
              top: menuTop,
              maxHeight: `calc(100dvh - ${menuTop}px - 16px)`,
              backdropFilter: "blur(var(--blur-panel))",
              WebkitBackdropFilter: "blur(var(--blur-panel))",
            }}
          >
            <div className={styles.section}>
              <button
                type="button"
                aria-expanded={spreadsOpen}
                className={`font-instrument-sm-emphasized ${styles.item} ${styles.trigger}`}
                onClick={() => setSpreadsOpen((value) => !value)}
              >
                <span>{dictionary.nav.tarotSpreads}</span>
                <span
                  className={`${styles.chevron} ${spreadsOpen ? styles.chevronOpen : ""}`}
                  style={{
                    maskImage: "url(/icons/chevron-down.svg)",
                    WebkitMaskImage: "url(/icons/chevron-down.svg)",
                  }}
                  aria-hidden
                />
              </button>
              <div
                className={`${styles.collapsible} ${spreadsOpen ? styles.collapsibleOpen : ""}`}
              >
                <div className={styles.collapsibleInner}>
                  <div className={styles.divider} />
                  <div className={styles.grid}>
                    <Link
                      href="/categories"
                      role="menuitem"
                      className={`font-instrument-sm-emphasized ${styles.gridItem}`}
                      onClick={closeMenu}
                    >
                      {dictionary.allTarotSpreads}
                    </Link>
                    {state.status !== "success" && <CatalogStatus locale={locale} status={state.status} retry={retry} />}
                    {state.status === "success" && categories.length === 0 && <CatalogStatus locale={locale} status="empty" />}
                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={categoryHref(category.slug, locale)}
                        role="menuitem"
                        className={`font-instrument-sm-emphasized ${styles.gridItem}`}
                        onClick={closeMenu}
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.divider} />
            <Link
              href="/tarot/cards"
              role="menuitem"
              className={`font-instrument-sm-emphasized ${styles.item}`}
              onClick={closeMenu}
            >
              {dictionary.nav.tarotCards}
            </Link>
            <div className={styles.divider} />
            <Link
              href="/articles"
              role="menuitem"
              className={`font-instrument-sm-emphasized ${styles.item}`}
              onClick={closeMenu}
            >
              {dictionary.nav.articles}
            </Link>
            <div className={styles.divider} />
            <Link
              href="/plans"
              role="menuitem"
              className={`font-instrument-sm-emphasized ${styles.item}`}
              onClick={closeMenu}
            >
              {dictionary.nav.plans}
            </Link>
            <div className={styles.divider} />
            <Link
              href="/faq"
              role="menuitem"
              className={`font-instrument-sm-emphasized ${styles.item}`}
              onClick={closeMenu}
            >
              {dictionary.nav.faq}
            </Link>
            <div className={styles.divider} />
            <button
              type="button"
              role="menuitem"
              className={`font-instrument-sm-emphasized ${styles.item} ${styles.account}`}
              onClick={() => {
                closeMenu();
                openAuth();
              }}
            >
              <Image
                src="/images/auth/user-small.svg"
                alt=""
                width={40}
                height={40}
                aria-hidden
                className={styles.accountIcon}
              />
              <span className={styles.accountLabel}>
                <span>{dictionary.account}</span>
                <span className={styles.accountChevron} aria-hidden />
              </span>
            </button>
            <div className={styles.divider} />
            <Link
              href="/tarot/instant-answer"
              role="menuitem"
              className={`font-instrument-sm-emphasized ${styles.item} ${styles.tarotReading}`}
              onClick={closeMenu}
            >
              {dictionary.tarotReading}
            </Link>
          </div>,
          document.body
        )}
    </div>
  );
}
