"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { isLocalTarotCardImage } from "@/lib/tarotCards";
import styles from "./CardArtwork.module.css";

export default function CardArtwork({
  src,
  alt,
  label,
  closeLabel,
}: {
  src: string;
  alt: string;
  label: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        className={styles.cardImageButton}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
      >
        <Image src={src} alt={alt} width={480} height={800} priority unoptimized={isLocalTarotCardImage(src)} />
        <span>{label}</span>
      </button>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.imageModal}
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setOpen(false)}
          >
            <button
              type="button"
              className={styles.imageModalClose}
              onClick={() => setOpen(false)}
              aria-label={closeLabel}
            >
              ×
            </button>
            <Image
              className={styles.modalImage}
              src={src}
              alt={alt}
              width={900}
              height={1500}
              unoptimized={isLocalTarotCardImage(src)}
              onClick={(event) => event.stopPropagation()}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
