"use client";
import { READING_TIMEOUT_MS, READING_POLL_INTERVAL_MS, READING_WATCHDOG_MS } from "../config/constants";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lang";
import { createReading, fetchReading, loadSpeakers, readingPayload, requestReadingAnswer, TarotError, type Reading, type Speaker } from "./reading";
import { connectReadingSocket, type AnswerEvent } from "./socket";
import { readingMessages } from "./messages";
import { useTarotStyle } from "@/components/TarotStyleProvider";
import { resolveSpeakerId } from "./styleStore";
import {
  clearReadingSession, completeLocaleSwitch, getReadingSession, hasReadingOwners,
  isReadingOwnerHandedOff, isLocaleSwitchPending, registerReadingOwner, resetReadingSession,
  setReadingSession, subscribeReadingSession, unregisterReadingOwner, updateReadingSession,
  type ReadingSnapshot,
} from "./readingSession";
import { startReading, type OnVisible } from "@/lib/kaelis-ga4";

type ActiveReading = {
  controller: AbortController;
  current: Reading | null;
  retry: () => Promise<void>;
  analytics?: ReturnType<typeof startReading>;
  analyticsCompleted?: boolean;
};

const activeReadings = new Map<string, ActiveReading>();
const resultVisibility = new Map<string, { readingId: string; onVisible: OnVisible }>();
let lastAttemptId = 0;

export function useReading(locale: Locale, categoryId: string, spreadId: string, enabled = true, sessionKey = 0) {
  const key = `reading:${sessionKey}`;
  const [speakers, setSpeakersState] = useState<Speaker[]>([]);
  const { speakerId: preferredSpeakerId, setSpeakerId, getSpeakerId } = useTarotStyle();
  const speakerId = resolveSpeakerId(speakers, preferredSpeakerId);
  const [question, setQuestionState] = useState("");
  const [draftQuestion, setDraftQuestionState] = useState("");
  const [reading, setReadingState] = useState<Reading | null>(null);
  const [busy, setBusyState] = useState(false);
  const [error, setErrorState] = useState("");
  const [speakerError, setSpeakerErrorState] = useState(false);
  const [firstCycleComplete, setFirstCycleCompleteState] = useState(false);
  const [attemptId, setAttemptId] = useState<number>();
  const [speakerAttempt, setSpeakerAttempt] = useState(0);
  const owner = useRef<string | null>(null);
  const text = readingMessages[locale];
  const snapshot = useRef<ReadingSnapshot>({ question, draftQuestion, reading, busy, error, speakerError, firstCycleComplete, speakers });
  const save = () => setReadingSession(key, snapshot.current);
  const setQuestion = (value: string) => {
    snapshot.current.question = value;
    save();
    setQuestionState(value);
  };
  const setDraftQuestion = (value: string) => {
    snapshot.current.draftQuestion = value;
    save();
    setDraftQuestionState(value);
  };
  const setSpeakers = useCallback((value: Speaker[]) => {
    snapshot.current = { ...(getReadingSession(key) ?? snapshot.current), speakers: value };
    setReadingSession(key, snapshot.current);
    setSpeakersState(value);
  }, [key]);
  const setError = (value: string) => {
    snapshot.current.error = value;
    save();
    setErrorState(value);
  };
  const setSpeakerError = useCallback((value: boolean) => {
    snapshot.current.speakerError = value;
    setReadingSession(key, snapshot.current);
    setSpeakerErrorState(value);
  }, [key]);
  const completeFirstCycle = useCallback((completedAttemptId: number | undefined) => {
    updateReadingSession(key, state => {
      if (state.attemptId !== completedAttemptId || state.firstCycleComplete) return state;
      return { ...state, firstCycleComplete: true };
    });
  }, [key]);

  useEffect(() => {
    const restored = getReadingSession(key);
    if (!restored) return;
    lastAttemptId = Math.max(lastAttemptId, restored.attemptId ?? 0);
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      snapshot.current = restored;
      setQuestionState(restored.question);
      setDraftQuestionState(restored.draftQuestion ?? "");
      setReadingState(restored.reading);
      setBusyState(restored.busy);
      setErrorState(restored.error);
      setSpeakerErrorState(restored.speakerError);
      setFirstCycleCompleteState(restored.firstCycleComplete);
      setAttemptId(restored.attemptId);
      setSpeakersState(restored.speakers ?? []);
    });
    return () => { active = false; };
  }, [key]);

  useEffect(() => {
    const controller = new AbortController();
    loadSpeakers(locale, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      setSpeakers(data);
      setSpeakerId(resolveSpeakerId(data, getSpeakerId()));
      setSpeakerError(false);
    }).catch(() => { if (!controller.signal.aborted) setSpeakerError(true); });
    return () => controller.abort();
  }, [locale, speakerAttempt, setSpeakerId, getSpeakerId, setSpeakerError, setSpeakers]);
  useEffect(() => {
    owner.current = registerReadingOwner(key);
    return () => {
      const keepActive = isReadingOwnerHandedOff(key, owner.current);
      unregisterReadingOwner(key, owner.current);
      if (!keepActive && !isLocaleSwitchPending() && !hasReadingOwners(key)) {
        activeReadings.get(key)?.controller.abort();
        activeReadings.delete(key);
        resultVisibility.delete(key);
        clearReadingSession(key);
      }
      owner.current = null;
    };
  }, [key]);
  useEffect(() => {
    if (categoryId && spreadId && isLocaleSwitchPending()) completeLocaleSwitch();
  }, [categoryId, spreadId]);
  useEffect(() => subscribeReadingSession(key, state => {
    if (!state) return;
    snapshot.current = state;
    setQuestionState(state.question);
    setDraftQuestionState(state.draftQuestion ?? "");
    setReadingState(state.reading);
    setBusyState(state.busy);
    setErrorState(state.error);
    setSpeakerErrorState(state.speakerError);
    setFirstCycleCompleteState(state.firstCycleComplete);
    setAttemptId(state.attemptId);
    setSpeakersState(state.speakers ?? []);
  }), [key]);
  // Exit animations may keep the old panel mounted; stop its flow immediately.
  useEffect(() => {
    if (!enabled && !isLocaleSwitchPending() && !isReadingOwnerHandedOff(key, owner.current)) {
      activeReadings.get(key)?.controller.abort();
      activeReadings.delete(key);
    }
  }, [enabled, key]);

  const reset = useCallback(() => {
    activeReadings.get(key)?.controller.abort(); activeReadings.delete(key);
    resultVisibility.delete(key);
    snapshot.current = {
      question: "", draftQuestion: "", reading: null, busy: false, error: "", speakerError: false,
      firstCycleComplete: false, speakers: snapshot.current.speakers,
    };
    resetReadingSession(key, snapshot.current);
    setQuestionState(""); setDraftQuestionState(""); setReadingState(null); setErrorState(""); setBusyState(false);
    setSpeakerErrorState(false); setFirstCycleCompleteState(false);
    setAttemptId(undefined);
  }, [key]);

  async function submit(value = question) {
    const submittedQuestion = value.trim();
    if (!enabled || activeReadings.has(key) || !submittedQuestion || !speakers.some(s => s.id === speakerId)) return;
    const controller = new AbortController();
    const task: ActiveReading = { controller, current: null, retry: async () => {} };
    activeReadings.set(key, task);
    const { signal } = controller;
    snapshot.current = {
      ...(getReadingSession(key) ?? snapshot.current),
      attemptId: ++lastAttemptId,
      question: submittedQuestion,
      reading: null,
      busy: true,
      error: "",
      firstCycleComplete: false,
      ui: undefined,
    };
    save();
    let closeSocket: (() => void) | undefined;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    let checking = false;
    let fallback = false;
    let deadline = Date.now() + READING_TIMEOUT_MS;
    const queued: AnswerEvent[] = [];
    const stopPolling = () => {
      clearTimeout(fallbackTimer);
      clearTimeout(watchdog);
    };
    const clean = () => {
      stopPolling();
      closeSocket?.();
    };
    const failReading = () => {
      task.current = null;
      clean();
      activeReadings.delete(key);
      updateReadingSession(key, state => ({ ...state, error: text.error }));
    };
    signal.addEventListener("abort", clean, { once: true });
    const publish = (next: Reading) => {
      if (signal.aborted || next.id !== task.current?.id || task.current.reading) return;
      next = { ...next, question: getReadingSession(key)?.question ?? task.current.question, cards: task.current.cards };
      task.current = next;
      if (next.reading && task.analytics && !task.analyticsCompleted) {
        task.analyticsCompleted = true;
        resultVisibility.set(key, { readingId: next.id, onVisible: task.analytics.complete() });
      }
      updateReadingSession(key, state => ({ ...state, reading: next, error: next.reading ? "" : state.error }));
      if (next.reading) clean();
    };
    const report = (cause: unknown) => {
      if (!signal.aborted) updateReadingSession(key, state => ({ ...state, error: cause instanceof TarotError && cause.status ? cause.message : text.error }));
    };
    const check = async () => {
      if (checking || signal.aborted || !task.current || task.current.reading) return;
      checking = true;
      try {
        const next = await fetchReading(task.current.id, locale, signal);
        if (signal.aborted) return;
        if (next.answerStatus === "failed") {
          failReading();
          return;
        }
        publish(next);
      }
      catch (cause) { report(cause); }
      finally { checking = false; }
    };
    const schedulePoll = () => {
      if (signal.aborted || !task.current || task.current.reading) return;
      if (Date.now() >= deadline) {
        // A late answer can still arrive on the existing subscription.
        stopPolling();
        updateReadingSession(key, state => state.error === text.waiting ? state : { ...state, error: text.waiting });
        return;
      }
      clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(poll, READING_POLL_INTERVAL_MS);
    };
    async function poll() {
      await check();
      schedulePoll();
    }
    const startFallback = () => {
      fallback = true;
      schedulePoll();
    };
    const answer = async (event: AnswerEvent) => {
      if (signal.aborted || !event.type?.startsWith("tarot.answer.")) return;
      if (!task.current) { queued.push(event); return; }
      const eventReadingId = event.data?.reading_id;
      if (typeof eventReadingId !== "number" || String(eventReadingId) !== task.current.id) return;
      if (event.type === "tarot.answer.failed") {
        failReading();
        return;
      }
      if (!task.current.reading) await check();
      if (event.type === "tarot.answer.requested") startFallback();
    };
    task.retry = async () => {
      if (signal.aborted) return;
      updateReadingSession(key, state => ({ ...state, error: "" })); deadline = Date.now() + READING_TIMEOUT_MS;
      await check(); startFallback();
    };
    try {
      try { closeSocket = await connectReadingSocket(locale, signal, event => { void answer(event); }, () => { void check(); }, startFallback); }
      catch { signal.throwIfAborted(); fallback = true; }
      const payload = readingPayload(submittedQuestion, categoryId, spreadId, speakerId);
      task.analytics = startReading({ category_id: categoryId, spread_id: spreadId, locale });
      const created = await createReading(payload, locale, signal);
      const next = created.answerStatus === "locked"
        ? await requestReadingAnswer(created.id, locale, signal)
        : created;
      if (signal.aborted) return;
      if (next.answerStatus === "failed") {
        failReading();
        return;
      }
      task.current = next;
      if (next.reading && task.analytics && !task.analyticsCompleted) {
        task.analyticsCompleted = true;
        resultVisibility.set(key, { readingId: next.id, onVisible: task.analytics.complete() });
      }
      updateReadingSession(key, state => ({ ...state, reading: next }));
      if (next.reading) clean();
      else {
        for (const event of queued) void answer(event);
        if (fallback) startFallback();
        // Recover a missed event even when the socket appears connected.
        watchdog = setTimeout(() => { void check(); startFallback(); }, READING_WATCHDOG_MS);
      }
    } catch (cause) {
      report(cause); clean();
      if (!signal.aborted) { activeReadings.delete(key); updateReadingSession(key, state => ({ ...state, busy: false })); controller.abort(); }
    } finally { if (!signal.aborted) updateReadingSession(key, state => ({ ...state, busy: false })); }
  }
  const errorKey = (["error", "waiting", "unavailable"] as const).find(key =>
    Object.values(readingMessages).some(messages => messages[key] === error));
  return { speakers, speakerId, setSpeakerId, question, draftQuestion, attemptId, firstCycleComplete, completeFirstCycle,
    setQuestion: (value: string) => { setQuestion(value); setError(""); }, reading, busy, error: errorKey ? text[errorKey] : error,
    onResultVisible: reading?.reading && resultVisibility.get(key)?.readingId === reading.id
      ? resultVisibility.get(key)?.onVisible : undefined,
    setDraftQuestion: (value: string) => { setDraftQuestion(value); setError(""); },
    speakerError, retrySpeakers: () => { setSpeakerError(false); setSpeakerAttempt(v => v + 1); },
    submit, reset, retry: () => { void activeReadings.get(key)?.retry(); } };
}
