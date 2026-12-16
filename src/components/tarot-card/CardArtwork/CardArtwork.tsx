"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import CardIcon from "../CardIcon";
import CardImage from "../CardImage";
import styles from "./CardArtwork.module.css";

type Artwork = {
  src: string;
  name: string;
  labels: { zoom: string; close: string; flip: string; reversed: string };
};

const ArtworkContext = createContext<
  | (Artwork & {
      turned: boolean;
      flip: () => void;
      zoom: (reset?: boolean) => void;
    })
  | null
>(null);

function useArtwork() {
  const value = useContext(ArtworkContext);
  if (!value) throw new Error("Missing ArtworkProvider");
  return value;
}

function FlipButton() {
  const { labels, turned, flip } = useArtwork();
  return (
    <button
      type="button"
      className={styles.round}
      aria-label={labels.flip}
      title={labels.flip}
      aria-pressed={turned}
      onClick={flip}
    >
      <CardIcon name="rotate" />
    </button>
  );
}

function FullCard({ preload = false }: { preload?: boolean }) {
  const { src, name, turned, labels } = useArtwork();
  return (
    <CardImage
      src={src}
      alt={turned ? `${name} — ${labels.reversed}` : name}
      preload={preload}
    />
  );
}

export function ArtworkProvider({
  children,
  ...artwork
}: Artwork & { children: ReactNode }) {
  const [turned, setTurned] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  function zoom(reset = false) {
    if (reset) setTurned(false);
    dialog.current?.showModal();
  }
  return (
    <ArtworkContext.Provider
      value={{
        ...artwork,
        turned,
        zoom,
        flip: () => setTurned((value) => !value),
      }}
    >
      {children}
      <dialog
        ref={dialog}
        className={styles.dialog}
        data-turned={turned || undefined}
        aria-label={artwork.name}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <FullCard />
        <div>
          <FlipButton />
          <button
            type="button"
            className={styles.round}
            aria-label={artwork.labels.close}
            autoFocus
            onClick={() => dialog.current?.close()}
          >
            <CardIcon name="close" />
          </button>
        </div>
      </dialog>
    </ArtworkContext.Provider>
  );
}

export default function CardArtwork({ caption }: { caption: string }) {
  const { zoom, labels, turned } = useArtwork();
  return (
    <figure className={styles.stage}>
      <div className={styles.cardBox}>
        <button
          className={styles.bigcard}
          type="button"
          data-turned={turned || undefined}
          aria-label={labels.zoom}
          onClick={() => zoom()}
        >
          <FullCard preload />
        </button>
        <div className={styles.control}>
          <button
            type="button"
            className={styles.round}
            aria-label={labels.zoom}
            title={labels.zoom}
            onClick={() => zoom()}
          >
            <CardIcon name="zoom" />
          </button>
          <FlipButton />
        </div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function CardDetail({ positionY }: { positionY?: number }) {
  const { src, zoom, labels } = useArtwork();
  return (
    <button
      className={styles.crop}
      type="button"
      aria-label={labels.zoom}
      onClick={() => zoom(true)}
    >
      <CardImage src={src} positionY={positionY} />
      <CardIcon name="zoom" />
    </button>
  );
}
