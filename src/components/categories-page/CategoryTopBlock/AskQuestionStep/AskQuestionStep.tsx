"use client";

import Image from "next/image";
import MainButton from "@/components/global/MainButton";
import type { Dictionary } from "@/lang";
import styles from "./AskQuestionStep.module.css";

export interface AskQuestionStepProps {
  dictionary: Dictionary["categoryPage"]["topBlock"];
  onContinue: () => void;
  question: string;
  onChange: (question: string) => void;
  disabled: boolean;
  loading: boolean;
  loadingLabel: string;
  error: string;
  embedded?: boolean;
}

export default function AskQuestionStep({ dictionary, onContinue, question, onChange, disabled, loading, loadingLabel, error, embedded = false }: AskQuestionStepProps) {
  const submitDisabled = disabled || loading || !question.trim();

  return (
    <div className={styles.inputArea}>
      <textarea
        className={`font-instrument-sm ${styles.inputBox} ${embedded ? styles.embedded : ""}`}
        placeholder={dictionary.placeholder}
        rows={1}
        value={question}
        onChange={event => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (!submitDisabled && !event.repeat) onContinue();
        }}
        disabled={loading}
        aria-label={dictionary.placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? "reading-question-error" : undefined}
      />
      <Image
        src="/icons/main-star-gradient.svg"
        alt=""
        width={50}
        height={62}
        className={styles.inputStar}
        aria-hidden
      />
      <div className={styles.continueWrap}>
        <MainButton
          variant="gradient"
          size="small"
          icon="/icons/right-arrow.svg"
          onClick={onContinue}
          disabled={submitDisabled}
          aria-busy={loading}
        >
          {loading ? loadingLabel : dictionary.continue}
        </MainButton>
      </div>
      {error && <p id="reading-question-error" className={styles.error} role="alert">{error}</p>}
    </div>
  );
}
