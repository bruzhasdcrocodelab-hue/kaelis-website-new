"use client";

import { useState } from "react";
import ReadingPlansModal from "@/components/reading/ReadingPlansModal";
import { useAuthModal } from "@/components/global/AuthModal/AuthModalContext";
import type { Locale } from "@/lang";
import { resolveV2ReadingAccess } from "@/lib/api";
import { readingAccessMessages } from "@/lib/tarot/accessMessages";

// Temporary switch for verifying the v2 reading request end to end.
const REQUIRE_ACTIVE_PLAN = true;

export function useReadingAccess(locale: Locale) {
  const { openAuth } = useAuthModal();
  const text = readingAccessMessages[locale];
  const [checking, setChecking] = useState(false);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [error, setError] = useState("");

  async function requestReading(startReading: () => void) {
    if (checking) return;
    setChecking(true);
    setError("");

    try {
      const access = await resolveV2ReadingAccess(locale);
      if (access.accountType === "guest") {
        await openAuth(() => {
          void requestReading(startReading);
        });
        return;
      }

      if (REQUIRE_ACTIVE_PLAN && !access.hasActivePlan) {
        setPlanModalOpen(true);
        return;
      }

      startReading();
    } catch {
      setError(text.error);
    } finally {
      setChecking(false);
    }
  }

  const closePlanModal = () => setPlanModalOpen(false);
  const modal = <ReadingPlansModal open={planModalOpen} locale={locale} onClose={closePlanModal} />;

  return { requestReading, checking, error, modal, checkingLabel: text.checking };
}
