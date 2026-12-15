"use client";

import { useEffect, useState, type ReactNode } from "react";
import styles from "./CombinationsSection.module.css";

type Pair = { id: string; name: string; body: ReactNode };

export default function PairSelector({
  items,
  label,
}: {
  items: Pair[];
  label: string;
}) {
  const [selected, setSelected] = useState(items[0]?.id);
  useEffect(() => {
    function readHash() {
      const id = window.location.hash.slice(1);
      if (items.some((item) => item.id === id)) {
        setSelected(id);
        requestAnimationFrame(() =>
          document
            .getElementById("pairs")
            ?.scrollIntoView({ behavior: "smooth" }),
        );
      }
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [items]);
  return (
    <>
      <nav className={styles.choices} aria-label={label}>
        {items.map(({ id, name }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={selected === id}
            aria-controls={id}
            onClick={(event) => {
              if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              setSelected(id);
              window.history.replaceState(null, "", `#${id}`);
            }}
          >
            {name}
          </a>
        ))}
      </nav>
      <div aria-live="polite">
        {items.map(({ id, body }) => (
          <div
            key={id}
            id={id}
            className={styles.pair}
            hidden={selected !== id}
          >
            {body}
          </div>
        ))}
      </div>
    </>
  );
}
