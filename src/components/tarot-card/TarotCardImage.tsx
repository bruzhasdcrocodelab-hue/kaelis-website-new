"use client";

import { useState } from "react";
import Image from "next/image";

export default function TarotCardImage({ src, alt, label, closeLabel }: { src: string; alt: string; label: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  return <>
    <button className="cardImageButton" type="button" onClick={() => setOpen(true)} aria-label={label}>
      <Image src={src} alt={alt} width={480} height={800} priority />
      <span>{label}</span>
    </button>
    {open && <div className="imageModal" role="dialog" aria-modal="true" aria-label={alt} onClick={() => setOpen(false)}>
      <button type="button" className="imageModalClose" onClick={() => setOpen(false)} aria-label={closeLabel}>×</button>
      <Image src={src} alt={alt} width={720} height={1200} onClick={(event) => event.stopPropagation()} />
    </div>}
  </>;
}
