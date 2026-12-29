"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { easingDefinitionToFunction, interpolate, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import type { Dictionary, Locale } from "@/lang";
import { readingMessages } from "@/lib/tarot/messages";
import { CYCLE_MS, fanTracks, loadingCards, progressTracks, textTracks, type Tracks } from "./loadingMotion";
import { mobileLoadingCards, mobileFanTracks, mobileTextTracks, mobileProgressTracks, MOBILE_CYCLE_MS, MOBILE_REST_PROGRESS, MOBILE_FAN_WIDTH, MOBILE_FAN_HEIGHT, MOBILE_CARD_WIDTH, MOBILE_CARD_HEIGHT } from "./mobileLoadingMotion";
import styles from "./ChooseCardsStep.module.css";

const ASSETS = ["/images/cards/default-card.png", "/images/backgrounds/pattern-categories-top-block-2.svg", "/images/reading-loading/mobile-mask.svg"];
const CYCLE_DURATION_MULTIPLIER = 1.15;
const DESKTOP_CYCLE_DURATION = CYCLE_MS * CYCLE_DURATION_MULTIPLIER;
const MOBILE_CYCLE_DURATION = MOBILE_CYCLE_MS * CYCLE_DURATION_MULTIPLIER;

export interface ChooseCardsStepProps {
  dictionary: Dictionary["categoryPage"]["topBlock"];
  locale: Locale;
  categoryLabel: string;
  error: string;
  answerReady: boolean;
  onRetry: () => void;
  onFirstCycleComplete: () => void;
  completedCycles?: number;
  onProgressChange: (completedCycles: number) => void;
}

// One shared clock drives every exported track, including text and progress.
// Sampling the original easing preserves the Figma spring and per-card offsets.
function useTracks(progress: MotionValue<number>, tracks: Tracks) {
  const sample = useMemo(() => {
    const readers = Object.fromEntries(Object.entries(tracks).map(([key, track]) => [key,
      interpolate(track.timing.times, track.values, { ease: track.timing.ease.map(easingDefinitionToFunction) }),
    ]));
    return (key: string, time: number, fallback: number) => readers[key]?.(time) ?? fallback;
  }, [tracks]);
  const transform = useTransform(progress, time => `translate(${sample("x", time, 0)}px, ${sample("y", time, 0)}px) rotate(${sample("rotate", time, 0)}deg) scale(${sample("scaleX", time, 1)}, ${sample("scaleY", time, 1)})`);
  const opacity = useTransform(progress, time => sample("opacity", time, 1));
  const width = useTransform(progress, time => sample("width", time, 4));
  return { transform, opacity, width };
}

function AnimatedLayer({ progress, tracks, className, children, left, top }: {
  progress: MotionValue<number>; tracks: Tracks; className: string; children: ReactNode; left?: number; top?: number;
}) {
  const { transform, opacity } = useTracks(progress, tracks);
  return <motion.div className={className} style={{ transform, opacity, left, top }}>{children}</motion.div>;
}

function sampleTrack(tracks: Tracks, key: keyof Tracks, time: number, fallback: number): number {
  const track = tracks[key];
  if (!track) return fallback;
  return Number(interpolate(track.timing.times, track.values, { ease: track.timing.ease.map(easingDefinitionToFunction) })(time));
}

function StaticLayer({ time, tracks, className, children, left, top }: {
  time: number; tracks: Tracks; className: string; children: ReactNode; left?: number; top?: number;
}) {
  const transform = `translate(${sampleTrack(tracks, "x", time, 0)}px, ${sampleTrack(tracks, "y", time, 0)}px) rotate(${sampleTrack(tracks, "rotate", time, 0)}deg) scale(${sampleTrack(tracks, "scaleX", time, 1)}, ${sampleTrack(tracks, "scaleY", time, 1)})`;
  const opacity = sampleTrack(tracks, "opacity", time, 1);
  return <div className={className} style={{ transform, opacity, left, top }}>{children}</div>;
}

function Progress({ progress, tracks }: { progress: MotionValue<number>; tracks: Tracks }) {
  const { width, opacity } = useTracks(progress, tracks);
  return <div className={styles.progress} aria-hidden><div className={styles.track} /><motion.div className={styles.fill} style={{ width, opacity }} /></div>;
}

function StaticProgress({ time, tracks }: { time: number; tracks: Tracks }) {
  const width = sampleTrack(tracks, "width", time, 4);
  const opacity = sampleTrack(tracks, "opacity", time, 1);
  return <div className={styles.progress} aria-hidden><div className={styles.track} /><div className={styles.fill} style={{ width, opacity }} /></div>;
}

export default function ChooseCardsStep({
  dictionary, locale, categoryLabel, error, answerReady, onRetry, onFirstCycleComplete,
  completedCycles: restoredCycles = 0, onProgressChange,
}: ChooseCardsStepProps) {
  const progress = useMotionValue(restoredCycles % 1);
  const [isMobile, setIsMobile] = useState(false);
  const reducedMotion = useReducedMotion();
  const staticScene = Boolean(reducedMotion || error);
  const visibleProgress = useTransform(progress, time => reducedMotion ? (isMobile ? MOBILE_REST_PROGRESS : 0.2656) : time);
  const lastFrame = useRef<number | null>(null);
  const completedCycles = useRef(restoredCycles);
  const cycleDuration = useRef(DESKTOP_CYCLE_DURATION);
  const [assetsReady, setAssetsReady] = useState(false);
  const firstCycleComplete = useRef(false);
  const text = readingMessages[locale];

  useEffect(() => {
    if (completedCycles.current < restoredCycles) {
      completedCycles.current = restoredCycles;
      progress.set(restoredCycles % 1);
    }
    if (restoredCycles >= 1 && !firstCycleComplete.current) {
      firstCycleComplete.current = true;
      onFirstCycleComplete();
    }
  }, [onFirstCycleComplete, progress, restoredCycles]);
  useEffect(() => () => onProgressChange(completedCycles.current), [onProgressChange]);

  useEffect(() => {
    if (!answerReady) return;
    // Missing artwork or paused animation frames must not hide a ready answer.
    const timeout = setTimeout(onFirstCycleComplete, Math.max(DESKTOP_CYCLE_DURATION, MOBILE_CYCLE_DURATION));
    return () => clearTimeout(timeout);
  }, [answerReady, onFirstCycleComplete]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 768px)");
    const update = () => {
      setIsMobile(query.matches);
      cycleDuration.current = query.matches ? MOBILE_CYCLE_DURATION : DESKTOP_CYCLE_DURATION;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let cancelled = false;
    // Count a visible cycle, not time spent downloading its artwork.
    const images = ASSETS.filter((_, index) => index < 2 || window.matchMedia("(max-width: 768px)").matches).map(src => new Promise<void>(resolve => {
      const image = new window.Image();
      image.onload = image.onerror = () => resolve();
      image.src = src;
      if (image.complete) resolve();
    }));
    void Promise.all(images).then(() => { if (!cancelled) setAssetsReady(true); });
    return () => { cancelled = true; };
  }, []);

  useAnimationFrame(time => {
    if (!assetsReady || error) {
      lastFrame.current = null;
      return;
    }
    lastFrame.current ??= time;
    completedCycles.current += (time - lastFrame.current) / cycleDuration.current;
    lastFrame.current = time;
    progress.set(completedCycles.current % 1);
    if (completedCycles.current >= 1 - 1e-9 && !firstCycleComplete.current) {
      firstCycleComplete.current = true;
      onFirstCycleComplete();
    }
  });

  return (
    <div className={styles.loading} data-reading-loading lang={locale} aria-busy={!error}>
      {!isMobile && <div className={styles.scene} data-loading-scene="desktop" aria-hidden>
        <div className={styles.fanPosition}>
          {staticScene
            ? <StaticLayer time={0.2656} tracks={fanTracks} className={styles.fan}>
            {loadingCards.map(card => (
              <StaticLayer key={card.id} time={0.2656} tracks={card.tracks} className={styles.card} left={card.left} top={card.top}>
                <Image src={ASSETS[0]} alt="" width={98} height={175} unoptimized className={styles.cardImage} />
              </StaticLayer>
            ))}
            </StaticLayer>
            : <AnimatedLayer progress={visibleProgress} tracks={fanTracks} className={styles.fan}>
              {loadingCards.map(card => (
                <AnimatedLayer key={card.id} progress={visibleProgress} tracks={card.tracks} className={styles.card} left={card.left} top={card.top}>
                  <Image src={ASSETS[0]} alt="" width={98} height={175} unoptimized className={styles.cardImage} />
                </AnimatedLayer>
              ))}
            </AnimatedLayer>}
        </div>
      </div>}
      {isMobile && <div className={styles.mobileScene} data-loading-scene="mobile" aria-hidden>
        <div className={styles.mobileFanPosition} style={{ width: MOBILE_FAN_WIDTH, height: MOBILE_FAN_HEIGHT }}>
          {staticScene
            ? <StaticLayer time={MOBILE_REST_PROGRESS} tracks={mobileFanTracks} className={styles.fan}>
              {mobileLoadingCards.map(card => (
                <StaticLayer key={card.id} time={MOBILE_REST_PROGRESS} tracks={card.tracks} className={styles.mobileCard} left={card.left} top={card.top}>
                  <Image src={ASSETS[0]} alt="" width={MOBILE_CARD_WIDTH} height={MOBILE_CARD_HEIGHT}
                    unoptimized className={styles.mobileCardImage} />
                </StaticLayer>
              ))}
            </StaticLayer>
            : <AnimatedLayer progress={visibleProgress} tracks={mobileFanTracks} className={styles.fan}>
              {mobileLoadingCards.map(card => (
                <AnimatedLayer key={card.id} progress={visibleProgress} tracks={card.tracks} className={styles.mobileCard} left={card.left} top={card.top}>
                  <Image src={ASSETS[0]} alt="" width={MOBILE_CARD_WIDTH} height={MOBILE_CARD_HEIGHT}
                    unoptimized className={styles.mobileCardImage} />
                </AnimatedLayer>
              ))}
            </AnimatedLayer>}
        </div>
      </div>}
      <div className={styles.content}>
        <div className={styles.category}>
          <Image src="/icons/eye-gradient.svg" alt="" width={24} height={24} />
          <p className="font-instrument-xs">{dictionary.categoryPrefix} {categoryLabel}</p>
        </div>
        <div className={styles.messages} aria-hidden>
          {dictionary.loadingMessages.map((message, index) => (
            staticScene
              ? <StaticLayer key={index} time={isMobile ? MOBILE_REST_PROGRESS : 0.2656} tracks={(isMobile ? mobileTextTracks : textTracks)[index]} className={styles.message}>
                <p className={`font-bona-topblock-title ${styles.title}`}>{message.title}</p>
                <p className={`font-instrument-xs ${styles.description}`}>{message.description}</p>
              </StaticLayer>
              : <AnimatedLayer key={index} progress={visibleProgress} tracks={(isMobile ? mobileTextTracks : textTracks)[index]} className={styles.message}>
              <p className={`font-bona-topblock-title ${styles.title}`}>{message.title}</p>
              <p className={`font-instrument-xs ${styles.description}`}>{message.description}</p>
            </AnimatedLayer>
          ))}
        </div>
        {!error && <span className={styles.srOnly} role="status">{text.generating}</span>}
        {staticScene
          ? <StaticProgress time={isMobile ? MOBILE_REST_PROGRESS : 0.2656} tracks={isMobile ? mobileProgressTracks : progressTracks} />
          : <Progress progress={visibleProgress} tracks={isMobile ? mobileProgressTracks : progressTracks} />}
        {error && <div className={styles.error} role="alert">{error} <button type="button" onClick={onRetry}>{text.retry}</button></div>}
      </div>
    </div>
  );
}
