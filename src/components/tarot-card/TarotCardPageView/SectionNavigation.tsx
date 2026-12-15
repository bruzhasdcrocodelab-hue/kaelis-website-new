"use client";

import { useEffect, useRef, useState } from "react";
import CardIcon, { type IconName } from "../CardIcon";
import type { CardContent } from "../content";
import layout from "./TarotCardPageView.module.css";
import styles from "./SectionNavigation.module.css";

const icons = {
  meaning: "book",
  love: "heart",
  yes: "yes",
  day: "sun",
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
    function update() {
      const threshold = (nav.current?.offsetHeight ?? 0) + 60;
      const requested = window.location.hash.slice(1);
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
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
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
