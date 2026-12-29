"use client";

import { dictionaries } from "@/lang";
import { useEffect, useLayoutEffect, useState } from "react";
import Image from "next/image";
import MainButton from "@/components/global/MainButton";
import TriggerButton, { GUIDE_ICON } from "@/components/categories-page/TriggerButton";
import BottomSheetSelect from "@/components/global/BottomSheetSelect";
import { useReadingNavigation } from "@/components/reading/ReadingNavigationProvider";
import type { Dictionary, Locale } from "@/lang";
import { useReading } from "@/lib/tarot/useReading";
import { readingMessages } from "@/lib/tarot/messages";
import { speakerGuide } from "@/lib/tarot/styleStore";
import { useReadingAccess } from "@/components/reading/useReadingAccess";
import styles from "./CategoryAskBlock.module.css";

export interface CategoryAskBlockProps {
  dictionary: Dictionary;
  locale: Locale;
  categoryId: string;
  spreadId: string;
  exampleQuestions: Array<{ _key: string; text: string }>;
  categoryLabel: string;
  onReadingStarted: (active: boolean) => void;
  onReadingStart?: () => void;
}

export default function CategoryAskBlock({ dictionary, locale, categoryId, spreadId, exampleQuestions, categoryLabel, onReadingStarted, onReadingStart }: CategoryAskBlockProps) {
  const flow = useReading(locale, categoryId, spreadId);
  const access = useReadingAccess(locale);
  const question = flow.draftQuestion;
  const setQuestion = flow.setDraftQuestion;
  const submitDisabled = !question.trim() || flow.busy || access.checking || !flow.speakerId;
  const navigation = useReadingNavigation();
  const [guideSheetOpen, setGuideSheetOpen] = useState(false);
  const text = readingMessages[locale];
  const selected = flow.speakers.find((speaker) => speaker.id === flow.speakerId);
  const speakerLabel = selected?.name ?? text.loading;
  const speakerIcon = GUIDE_ICON[selected ? speakerGuide(selected) ?? "analyst" : "analyst"];
  const readingStarted = !!flow.reading || flow.busy;
  const started = readingStarted || !!flow.question.trim();
  const hasProgress = started || !!flow.draftQuestion.trim();

  useEffect(() => { onReadingStarted(readingStarted); }, [onReadingStarted, readingStarted]);
  useLayoutEffect(() => navigation?.register({ started: hasProgress, reset: flow.reset }), [navigation, hasProgress, flow.reset]);
  const start = (value: string, clearField: boolean) => {
    const draft = flow.draftQuestion;
    const submit = () => {
      flow.setDraftQuestion(clearField ? "" : draft);
      onReadingStart?.();
      void flow.submit(value);
    };
    void access.requestReading(() => {
      if (started) navigation?.request(submit, "switch");
      else submit();
    });
  };
  const submitQuestion = () => start(question, true);

  return <section id="category-ask-question" className={styles.section} aria-label={dictionary.categoryPage.topBlock.askTitle}>
    <Image
      src="/images/backgrounds/pattern-categories-top-block-2.svg"
      alt=""
      width={1627}
      height={731}
      className={styles.pattern}
      loading="eager"
      fetchPriority="high"
      aria-hidden
    />
    <div className={styles.content}>
      <div className={styles.headingRow}>
        <div>
          <h2 className={`font-bona-topblock-title ${styles.title}`}>{dictionary.categoryPage.topBlock.askTitle}</h2>
          <p className={`font-instrument-xs ${styles.description}`}>{dictionary.categoryPage.topBlock.askDescription}</p>
        </div>
        <div className={styles.triggerDesktop}>
          <TriggerButton dictionary={dictionary.categoryPage.topBlock.guides} options={flow.speakers.map((speaker) => ({ value: speaker.id, label: speaker.name, icon: GUIDE_ICON[speakerGuide(speaker) ?? "analyst"] }))} value={flow.speakerId} onChange={flow.setSpeakerId} disabled={flow.busy || !flow.speakers.length} />
        </div>
        <MainButton variant="default" size="small" className={styles.triggerMobile} icon={speakerIcon} aria-label={speakerLabel} onClick={() => setGuideSheetOpen(true)} disabled={flow.busy || !flow.speakers.length} muted>{speakerLabel}</MainButton>
      </div>
      <label className={`font-instrument-sm ${styles.label}`} htmlFor="category-question">{dictionaries[locale].categoryCopy.question}</label>
      <textarea
        id="category-question"
        className={`font-instrument-sm ${styles.input}`}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (!submitDisabled && !event.repeat) submitQuestion();
        }}
        placeholder={dictionary.categoryPage.topBlock.placeholder}
        disabled={flow.busy || access.checking}
        aria-invalid={!!flow.error}
      />
      <div className={styles.submitWrap}>
        <MainButton
          variant="gradient"
          size="small"
          icon="/icons/right-arrow.svg"
          onClick={submitQuestion}
          disabled={submitDisabled}
          aria-busy={flow.busy || access.checking}
        >
          {flow.busy ? text.loading : access.checking ? access.checkingLabel : dictionaries[locale].categoryCopy.getReading}
        </MainButton>
      </div>
      <p className={`font-instrument-xs ${styles.tryTitle}`}>{dictionaries[locale].categoryCopy.tryQuestion}</p>
      <div className={styles.presets}>
        {exampleQuestions.slice(0, 3).map((question) => (
          <button
            className={`font-instrument-xs ${styles.preset}`}
            key={question._key}
            type="button"
            onClick={() => start(question.text, false)}
            disabled={flow.busy || access.checking || !flow.speakerId}
          >
            {question.text}
            <span className={styles.presetIcon} aria-hidden />
          </button>
        ))}
      </div>
      {(flow.error || access.error) && <p className={`font-instrument-xs ${styles.error}`} role="alert">{access.error || flow.error}</p>}
      <span className={styles.category} aria-hidden>{categoryLabel}</span>
      <BottomSheetSelect
        open={guideSheetOpen}
        onClose={() => setGuideSheetOpen(false)}
        options={flow.speakers.map((speaker) => ({ value: speaker.id, label: speaker.name, icon: GUIDE_ICON[speakerGuide(speaker) ?? "analyst"], description: dictionary.categoryPage.topBlock.guideDescriptions[speakerGuide(speaker) ?? "analyst"] }))}
        selectedValue={flow.speakerId}
        onSelect={flow.setSpeakerId}
      />
      {access.modal}
    </div>
  </section>;
}
