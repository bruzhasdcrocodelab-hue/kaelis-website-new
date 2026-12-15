"use client";

import { useEffect, useRef, useState } from "react";
import CardIcon, { type IconName } from "../CardIcon";
import type { CardContent } from "../content";
import layout from "./TarotCardPageView.module.css";
import styles from "./SectionNavigation.module.css";

const icons = {
  meaning: "book",
  yes: "yes",
  day: "sun",
  love: "heart",
  work: "work",
  pairs: "cards",
  example: "star",
  faq: "faq",
} satisfies Record<keyof CardContent["nav"], IconName>;

const ids = Object.keys(icons) as (keyof typeof icons)[];

export default function SectionNavigation({
  label,
  items,
}: {
  label: string;
  items: CardContent["nav"];
}) {
  const [active, setActive] = useState("");
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const targets = ids.map((id) => document.getElementById(id));
    const navigation = nav.current;
    const mobile = window.matchMedia("(max-width: 720px)");
    let requested = "";
    let scrolling = false;
    let timer: number;
    function finish() {
      window.clearTimeout(timer);
      scrolling = false;
      update();
    }

    function follow(id: string) {
      if (!targets.some((target) => target?.id === id)) return;
      requested = id;
      scrolling = true;
      update();
    }

    function followHash() {
      follow(window.location.hash.slice(1));
    }

    // Re-selecting the same hash after manual scrolling fires no hashchange.
    function select(event: MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link) return;
      follow(link.hash.slice(1));
    }

    function update() {
      if (scrolling) {
        setActive(requested);
        // Also release the selection when the target is already in view.
        window.clearTimeout(timer);
        timer = window.setTimeout(finish, 150);
        return;
      }
      const threshold = mobile.matches
        ? 60
        : (navigation?.offsetHeight ?? 0) + 60;
      let current = "";
      let closest = -Infinity;
      for (const target of targets) {
        if (!target) continue;
        const top = target.getBoundingClientRect().top;
        // Side-by-side sections can start at the same scroll position.
        if (
          top <= threshold &&
          (top > closest || (top === closest && target.id === requested))
        ) {
          closest = top;
          current = target.id;
        }
      }
      setActive(current);
    }
    requested = window.location.hash.slice(1);
    update();
    navigation?.addEventListener("click", select);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", followHash);
    return () => {
      window.clearTimeout(timer);
      navigation?.removeEventListener("click", select);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", followHash);
    };
  }, []);

  return (
    <nav ref={nav} className={styles.jump} aria-label={label}>
      <div className={layout.wrap}>
        {ids.map((id) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
          >
            <CardIcon name={icons[id]} />
            {items[id]}
          </a>
        ))}
      </div>
    </nav>
  );
}
