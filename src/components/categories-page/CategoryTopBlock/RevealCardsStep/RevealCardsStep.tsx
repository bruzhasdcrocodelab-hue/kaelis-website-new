"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import MainButton from "@/components/global/MainButton";
import Link from "@/components/reading/ReadingLink";
import type { Dictionary, Locale } from "@/lang";
import { presentCards, type PresentedCard as TarotCard } from "@/lib/tarot/cardPresentation";
import { tarotDeck } from "@/lib/tarotDeck";
import type { Reading } from "@/lib/tarot/reading";
import { readingMessages } from "@/lib/tarot/messages";
import { cardReadingSections, interpretationSections } from "@/lib/tarot/readingSections";
import ReadingScroll from "./ReadingScroll";
import ReadingContent from "./ReadingContent";
import RevealSheet from "./RevealSheet";
import { revealMessages } from "./revealMessages";
import { observeResult, type OnVisible } from "@/lib/kaelis-ga4";
import SpreadViewport, { type SpreadViewportHandle } from "./SpreadViewport";
import { readRevealMetrics, spreadGeometry, type Point, type RevealMetrics } from "./revealGeometry";
import { getReadingUi, setReadingUi, type ReadingUiState } from "@/lib/tarot/readingSession";
import styles from "./RevealCardsStep.module.css";

export interface RevealCardsStepProps {
  dictionary: Dictionary["categoryPage"]["topBlock"];
  locale: Locale;
  reading: Reading;
  onResultVisible?: OnVisible;
  error: string;
  onRetry: () => void;
  onStartOver: () => void;
  sessionActive?: boolean;
  sessionKey: string;
}

type Phase = "preparing" | "dealing" | "flipping" | "focusing" | "ready";

function CardArt({ card, locale, sizes = "(max-width: 768px) 120px, 240px", supersample = false }: { card: TarotCard; locale: Locale; sizes?: string; supersample?: boolean }) {
  const image = <Image src={card.missingArt ? card.image : `${card.image}?v=complete`} alt="" fill loading="eager" quality={100} sizes={sizes}
    unoptimized={!card.missingArt} className={styles.cardArtImage} style={{ transform: card.reversed ? "rotate(180deg)" : undefined }} />;
  return <>
    {supersample ? <div className={styles.cardArtRaster}>{image}</div> : image}
    {card.missingArt && <span className={styles.missingArt}>{readingMessages[locale].noArt}</span>}
  </>;
}

function RevealCard({ card, locale, isRevealed, isSelected, interactive, moreInfoLabel, metrics, reduced, animateSelectionOnMount = false, onCardClick, onFlipComplete }: {
  card: TarotCard; locale: Locale; isRevealed: boolean; isSelected: boolean; interactive: boolean;
  moreInfoLabel: string; metrics: RevealMetrics; reduced: boolean;
  animateSelectionOnMount?: boolean;
  onCardClick: () => void; onFlipComplete: () => void;
}) {
  const angle = Math.abs(metrics.rotation) * Math.PI / 180;
  const nameRise = metrics.cardWidth * Math.sin(angle) - metrics.cardHeight * (1 - Math.cos(angle));
  const selectionTransition = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: metrics.stiffness, damping: metrics.damping };
  return <div className={styles.revealCardCol}>
    <motion.p lang={locale} className={`font-instrument-xs-emphasized ${styles.revealCardName}`}
      animate={{ opacity: isRevealed ? 1 : 0, y: isSelected ? -nameRise : 0 }}
      transition={selectionTransition}>{card.name[locale]}</motion.p>
    <motion.button type="button" className={styles.revealCard} aria-label={card.name[locale]}
      aria-pressed={isSelected} disabled={!interactive}
      initial={animateSelectionOnMount ? { rotate: 0 } : false}
      animate={{ rotate: isSelected ? metrics.rotation : 0 }} transition={selectionTransition}
      onClick={event => { event.stopPropagation(); onCardClick(); }}>
      <motion.div className={styles.revealCardFace} initial={{ rotateY: isRevealed ? 180 : 0 }}
        animate={{ rotateY: isRevealed ? 180 : 0 }}
        transition={{ duration: reduced ? 0 : metrics.flip, ease: metrics.ease }}
        onAnimationComplete={() => { if (isRevealed) onFlipComplete(); }}>
        <div className={styles.cardBack}><Image src="/images/cards/default-card.png" alt="" fill sizes="200px" /></div>
        <div className={styles.cardFront}>
          <CardArt card={card} locale={locale} supersample />
          {!isSelected && <div className={styles.revealCardHoverOverlay}><p className="font-instrument-xs-emphasized">{moreInfoLabel}</p></div>}
        </div>
      </motion.div>
    </motion.button>
  </div>;
}

/** Keying the session prevents late callbacks or a previous selection leaking into a new reading. */
export default function RevealCardsStep(props: RevealCardsStepProps) {
  return <RevealSession key={props.reading.id} {...props} />;
}

function RevealSession({ dictionary, locale, reading, onResultVisible, error, onRetry, onStartOver, sessionActive = true, sessionKey }: RevealCardsStepProps) {
  const [restored] = useState(() => {
    const saved = getReadingUi(sessionKey)?.reveal;
    return saved?.readingId === reading.id ? saved : undefined;
  });
  const cards = useMemo(() => presentCards(reading, locale), [reading, locale]);
  const text = readingMessages[locale];
  const labels = revealMessages[locale];
  const reduced = !!useReducedMotion();
  const areaRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const viewportApi = useRef<SpreadViewportHandle | null>(null);
  const [metrics, setMetrics] = useState<RevealMetrics | null>(null);
  const [origin, setOrigin] = useState<Point | null>(restored ? { x: 0, y: 0 } : null);
  const [phase, setPhase] = useState<Phase>(restored ? "ready" : "preparing");
  const [selectedPosition, setSelectedPosition] = useState<string | null>(restored?.selectedPosition ?? null);
  const answerVisible = phase === "ready";
  const [isMobile, setIsMobile] = useState(false);
  const [answerGlowPaused, setAnswerGlowPaused] = useState(false);
  const [sheet, setSheet] = useState<"card" | "answer" | null>(restored?.sheet ?? null);
  const [openSections, setOpenSections] = useState(restored?.openSections ?? []);
  const [scrollTops, setScrollTops] = useState(restored?.scrollTops ?? {});
  const viewport = useRef(restored?.viewport);
  const mobileControlsRef = useRef<HTMLDivElement>(null);
  const desktopAnswerHeadingRef = useRef<HTMLHeadingElement>(null);
  const mobileAnswerHeadingRef = useRef<HTMLHeadingElement>(null);
  const landed = useRef(new Set<string>());
  const flipped = useRef(new Set<string>());
  const pointerStart = useRef<Point | null>(null);
  const selectedCard = cards.find(card => card.position === selectedPosition) ?? null;
  const selectedCardSlug = selectedCard
    ? tarotDeck.find(card => card.image === selectedCard.image)?.slug
    : undefined;
  const cardSections = useMemo(() => cardReadingSections(
    reading.cards.find(card => card.position === selectedPosition)?.description,
    reading.reading?.cards.find(card => card.position === selectedPosition)?.text,
  ), [reading, selectedPosition]);
  const answerSections = useMemo(() => interpretationSections(reading.reading?.sections), [reading.reading]);
  const closeSheet = useCallback(() => { setSheet(null); setSelectedPosition(null); }, []);
  const geometry = useMemo(() => metrics ? spreadGeometry(cards, metrics) : null, [cards, metrics]);
  const isRevealed = phase === "flipping" || phase === "focusing" || phase === "ready";
  const selectedCardIndex = selectedCard ? cards.findIndex(card => card.position === selectedCard.position) : -1;
  const selectedOverlay = !isMobile && selectedCard && metrics && geometry && selectedCardIndex >= 0
    ? {
      point: geometry.positions[selectedCardIndex],
      width: metrics.cardWidth,
      height: metrics.cardHeight,
      content: <RevealCard key={selectedCard.position} card={selectedCard} locale={locale} metrics={metrics} reduced={reduced}
        isRevealed={isRevealed} isSelected interactive={false} moreInfoLabel={dictionary.moreInfo}
        animateSelectionOnMount
        onCardClick={() => {}} onFlipComplete={() => {}} />,
    }
    : null;
  const onReady = useCallback((point: Point) => {
    setOrigin(previous => previous ?? point);
    setPhase(previous => previous === "preparing" ? "dealing" : previous);
  }, []);

  useLayoutEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const resize = () => { setIsMobile(media.matches); setSheet(null); setSelectedPosition(null); };
    const frame = requestAnimationFrame(() => { setMetrics(readRevealMetrics()); setIsMobile(media.matches); });
    media.addEventListener("change", resize);
    return () => { cancelAnimationFrame(frame); media.removeEventListener("change", resize); };
  }, []);

  useEffect(() => {
    if (!onResultVisible || !answerVisible) return;
    const heading = isMobile
      ? sheet === "answer" ? mobileAnswerHeadingRef.current : null
      : desktopAnswerHeadingRef.current;
    if (!heading) return;
    return observeResult(heading, onResultVisible);
  }, [answerVisible, isMobile, onResultVisible, sheet]);

  useEffect(() => {
    if (!isMobile) return;
    const controls = mobileControlsRef.current;
    if (!controls) return;
    const observer = new IntersectionObserver(([entry]) => {
      setAnswerGlowPaused(!entry.isIntersecting || entry.intersectionRect.width === 0 || entry.intersectionRect.height === 0);
    }, { rootMargin: "120px" });
    observer.observe(controls);
    return () => observer.disconnect();
  }, [isMobile]);

  // Focus only on the first real card; later selections leave the user's viewport intact.
  const firstPosition = cards[0]?.position;
  const firstX = geometry?.positions[0]?.x;
  const firstY = geometry?.positions[0]?.y;
  useEffect(() => {
    if (phase !== "focusing" || !metrics || firstX == null || firstY == null) return;
    const duration = reduced ? 0 : metrics.focus;
    const completeFocus = () => {
      if (!window.matchMedia("(max-width: 768px)").matches) setSelectedPosition(firstPosition);
      setPhase("ready");
    };
    // An interrupted viewport animation must still allow the answer to open.
    const timeout = setTimeout(completeFocus, duration * 1000 + 100);
    const cancelFocus = viewportApi.current?.focus({
      x: firstX + metrics.cardWidth / 2,
      y: firstY + metrics.labelHeight + metrics.gap + metrics.cardHeight / 2,
    }, duration, completeFocus);
    return () => {
      clearTimeout(timeout);
      cancelFocus?.();
    };
  }, [phase, metrics, firstPosition, firstX, firstY, reduced]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => { if (event.key === "Escape" && !window.matchMedia("(max-width: 768px)").matches) setSelectedPosition(null); };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, []);

  const transition = useMemo(() => ({ duration: reduced ? 0 : metrics?.detail ?? 0, ease: metrics?.ease }), [reduced, metrics]);
  const saveReveal = useCallback((next: Partial<NonNullable<ReadingUiState["reveal"]>> = {}) => {
    setReadingUi(sessionKey, {
      ...getReadingUi(sessionKey),
      reveal: {
        readingId: reading.id,
        phase,
        selectedPosition,
        answerVisible,
        sheet,
        openSections,
        scrollTops,
        viewport: viewport.current,
        ...next,
      },
    });
  }, [answerVisible, openSections, phase, reading.id, scrollTops, selectedPosition, sessionKey, sheet]);
  const updateViewport = useCallback((view: NonNullable<ReadingUiState["reveal"]>["viewport"]) => {
    viewport.current = view;
    const current = getReadingUi(sessionKey);
    if (!current?.reveal) return;
    setReadingUi(sessionKey, {
      ...current,
      reveal: { ...current.reveal, viewport: view },
    });
  }, [sessionKey]);
  useEffect(() => { saveReveal(); }, [saveReveal]);
  useEffect(() => () => saveReveal(), [saveReveal]);
  const select = (position: string) => {
    if (phase !== "ready") return;
    const nextPosition = isMobile ? position : selectedPosition === position ? null : position;
    const nextSheet = isMobile ? "card" : sheet;
    setSelectedPosition(nextPosition);
    if (isMobile) setSheet("card");
    saveReveal({ selectedPosition: nextPosition, sheet: nextSheet });
  };
  const updateSection = useCallback((id: string, open: boolean) => {
    setOpenSections(previous => open ? [...new Set([...previous, id])] : previous.filter(item => item !== id));
  }, []);
  const updateScroll = useCallback((id: string, value: number) => {
    setScrollTops(previous => ({ ...previous, [id]: value }));
  }, []);

  return <>
    <div ref={areaRef} className={styles.revealArea} data-reveal-phase={phase} aria-busy={phase !== "ready"}>
      {metrics && geometry ? <SpreadViewport width={geometry.width} height={geometry.height}
        locked={phase !== "ready"} apiRef={viewportApi} onReady={onReady} initialView={restored?.viewport}
        onViewChange={updateViewport} overlay={selectedOverlay}>
        {origin && cards.map((card, index) => {
          const point = geometry.positions[index];
          return <motion.div key={card.position} className={styles.positionedCard} data-card-position={card.position}
            data-overlay-card={selectedOverlay && selectedPosition === card.position ? "true" : undefined}
            style={{ left: point.x, top: point.y }}
            initial={restored ? false : { x: origin.x - point.x - metrics.cardWidth / 2, y: origin.y - point.y }}
            animate={{ x: 0, y: 0 }}
            transition={{ duration: reduced ? 0 : metrics.deal, delay: reduced ? 0 : index * metrics.stagger, ease: metrics.ease }}
            onAnimationComplete={() => {
              landed.current.add(card.position);
              if (landed.current.size === cards.length) setPhase(previous => previous === "dealing" ? "flipping" : previous);
            }}>
            <RevealCard card={card} locale={locale} metrics={metrics} reduced={reduced}
              isRevealed={isRevealed} isSelected={selectedPosition === card.position} interactive={phase === "ready"}
              moreInfoLabel={dictionary.moreInfo} onCardClick={() => select(card.position)}
              onFlipComplete={() => {
                flipped.current.add(card.position);
                if (flipped.current.size === cards.length) setPhase(previous => previous === "flipping" ? "focusing" : previous);
              }} />
          </motion.div>;
        })}
      </SpreadViewport> : <div className={styles.spreadViewport} />}
      {error && <div className={styles.readingError} role="alert">{error} <button type="button" onClick={onRetry}>{text.retry}</button></div>}
    </div>
    {isMobile && <p className={styles.mobileHint}>{labels.chooseCard}</p>}
    {isMobile && <div ref={mobileControlsRef} className={styles.mobileControls} data-reveal-controls data-answer-glow-paused={answerGlowPaused || undefined} inert={!sessionActive} aria-hidden={!sessionActive}>
      <MainButton variant="gradient" size="large" icon="/icons/sparkles.svg" className={styles.answerButton} disabled={phase !== "ready"}
        onClick={() => { setSelectedPosition(null); setSheet("answer"); }}>{labels.seeAnswer}</MainButton>
      <MainButton variant="default" size="large" icon="/icons/right-arrow.svg" muted onClick={onStartOver}>{labels.restart}</MainButton>
    </div>}
    {!isMobile && <div ref={detailRef} className={styles.detailLayer} data-reading-details>
      <div className={styles.detailSlot}>
        <AnimatePresence>
          {selectedCard && <motion.section key="selected-detail" className={styles.cardDetail} data-selected-detail
            initial={{ opacity: 0, y: "110%" }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: "110%" }} transition={transition}
            tabIndex={0} aria-label={`${dictionary.closeCard}: ${selectedCard.name[locale]}`}
            onKeyDown={event => {
              if (event.target !== event.currentTarget) return;
              if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedPosition(null); }
            }}
            onPointerDown={event => { pointerStart.current = { x: event.clientX, y: event.clientY }; }}
            onClick={event => {
              // Scrolling long information must not accidentally dismiss the selected card.
              const start = pointerStart.current;
              if (!(event.target as HTMLElement).closest("button, a") && !window.getSelection()?.toString() &&
                (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5)) setSelectedPosition(null);
              pointerStart.current = null;
            }}>
            <h2 className={styles.detailHeader}>{labels.cardDescription}</h2>
            <ReadingScroll key={selectedPosition} scrollTop={scrollTops.card ?? 0} onScrollTopChange={value => updateScroll("card", value)}>
              <ReadingContent sections={cardSections} locale={locale} card={selectedCard.name[locale]} artwork={<CardArt card={selectedCard} locale={locale} />} openSections={openSections} onOpenChange={updateSection} />
            </ReadingScroll>
            {selectedCardSlug && <Link className={styles.cardPageLink} href={`/tarot/cards/${selectedCardSlug}`}>
              {locale === "ru" ? "\u041f\u043e\u0434\u0440\u043e\u0431\u043d\u0435\u0435 \u043e \u043a\u0430\u0440\u0442\u0435" : locale === "uk" ? "\u0414\u0456\u0437\u043d\u0430\u0442\u0438\u0441\u044f \u0431\u0456\u043b\u044c\u0448\u0435 \u043f\u0440\u043e \u043a\u0430\u0440\u0442\u0443" : "Learn more about this card"}
              <Image src="/icons/right-arrow.svg" alt="" width={16} height={16} />
            </Link>}
          </motion.section>}
        </AnimatePresence>
      </div>
      <div className={styles.detailSlot}>
        {answerVisible && <motion.section className={styles.cardDetail} data-ai-detail aria-label={dictionary.readingAnswer}
          initial={{ opacity: 0, y: "110%" }} animate={{ opacity: 1, y: 0 }} transition={transition}>
          <h2 ref={desktopAnswerHeadingRef} className={styles.detailHeader}>{labels.interpretation}</h2>
          <ReadingScroll scrollTop={scrollTops.answer ?? 0} onScrollTopChange={value => updateScroll("answer", value)}>
            <ReadingContent sections={answerSections} locale={locale} openSections={openSections} onOpenChange={updateSection} />
          </ReadingScroll>
        </motion.section>}
      </div>
    </div>}
    {!isMobile && <div className={styles.startOver}>
      <MainButton variant="gradient" size="small" icon="/icons/right-arrow.svg" onClick={onStartOver}>{dictionary.startOver}</MainButton>
    </div>}
    <RevealSheet open={sessionActive && isMobile && sheet !== null} onClose={closeSheet} locale={locale} transition={transition} card={sheet === "card"}
      titleRef={sheet === "answer" ? mobileAnswerHeadingRef : undefined}
      title={sheet === "card" ? labels.cardDescription : labels.interpretation}>
      {sheet === "card" && selectedCard
        ? <>
          <ReadingContent key={selectedPosition} sections={cardSections} locale={locale} card={selectedCard.name[locale]} artwork={<CardArt card={selectedCard} locale={locale} sizes="calc(100vw - 56px)" />} openSections={openSections} onOpenChange={updateSection} />
          {selectedCardSlug && <Link className={styles.cardPageLink} href={`/tarot/cards/${selectedCardSlug}`}>
            {locale === "ru" ? "\u041f\u043e\u0434\u0440\u043e\u0431\u043d\u0435\u0435 \u043e \u043a\u0430\u0440\u0442\u0435" : locale === "uk" ? "\u0414\u0456\u0437\u043d\u0430\u0442\u0438\u0441\u044f \u0431\u0456\u043b\u044c\u0448\u0435 \u043f\u0440\u043e \u043a\u0430\u0440\u0442\u0443" : "Learn more about this card"}
            <Image src="/icons/right-arrow.svg" alt="" width={16} height={16} />
          </Link>}
        </>
        : <ReadingContent sections={answerSections} locale={locale} openSections={openSections} onOpenChange={updateSection} />}
    </RevealSheet>
  </>;
}
