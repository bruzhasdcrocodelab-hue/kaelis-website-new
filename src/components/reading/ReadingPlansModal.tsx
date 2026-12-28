"use client";

import { useEffect, useState } from "react";
import ConfirmationModal from "@/components/global/ConfirmationModal/ConfirmationModal";
import MainButton from "@/components/global/MainButton";
import PlanCard, { type PlanCardState } from "@/components/global/PlanCard";
import type { Locale } from "@/lang";
import { fetchWebsitePlanOffers, type WebsitePlanOffer } from "@/lib/plans";
import { readingAccessMessages } from "@/lib/tarot/accessMessages";
import styles from "./ReadingPlansModal.module.css";

type Props = { open: boolean; locale: Locale; onClose: () => void };
type LoadState = "loading" | "ready" | "error";

function formatPrice(price: number, locale: Locale) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(price);
}

export default function ReadingPlansModal({ open, locale, onClose }: Props) {
  const copy = readingAccessMessages[locale];
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<{
    key: string;
    status: Exclude<LoadState, "loading">;
    offers: WebsitePlanOffer[];
  } | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const requestKey = `${locale}:${retryKey}`;
  const currentResult = result?.key === requestKey ? result : null;
  const offers = currentResult?.offers ?? [];
  const status: LoadState = currentResult?.status ?? "loading";

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    let active = true;

    void fetchWebsitePlanOffers(locale, controller.signal).then(
      (nextOffers) => {
        if (active) setResult({ key: requestKey, status: "ready", offers: nextOffers });
      },
      () => {
        if (active && !controller.signal.aborted) setResult({ key: requestKey, status: "error", offers: [] });
      },
    );

    return () => {
      active = false;
      controller.abort();
    };
  }, [locale, open, requestKey]);

  const orderedOffers = (["monthly", "yearly"] as const).flatMap((period) => {
    const offer = offers.find((item) => item.period === period);
    return offer ? [offer] : [];
  });

  const emptyState = status === "loading" ? (
    <div className={styles.state} role="status">
      <span className={styles.spinner} aria-hidden />
      <p>{copy.loadingPlans}</p>
    </div>
  ) : status === "error" ? (
    <div className={styles.state} role="alert">
      <p>{copy.loadPlansError}</p>
      <MainButton type="button" variant="stroke" size="small" onClick={() => setRetryKey((value) => value + 1)}>
        {copy.retry}
      </MainButton>
    </div>
  ) : orderedOffers.length === 0 ? (
    <p className={styles.state} role="status">{copy.noOffers}</p>
  ) : null;

  const close = () => {
    setNotice("");
    setRetryKey((value) => value + 1);
    onClose();
  };

  return (
    <ConfirmationModal
      open={open}
      wide
      initialFocus="dialog"
      hideActions
      title={copy.title}
      message={copy.message}
      confirmLabel={copy.choosePlan}
      cancelLabel={copy.cancel}
      onConfirm={close}
      onCancel={close}
    >
      <p className={styles.trial}>{copy.trial}</p>
      {emptyState ?? (
        <>
          <div className={styles.plans}>
            {orderedOffers.map(({ period, plan }) => {
              const isYearly = period === "yearly";
              const state: PlanCardState = {
                type: "available",
                badgeLabel: isYearly ? copy.yearly : copy.monthly,
                actionLabel: copy.choosePlan,
              };

              return (
                <PlanCard
                  key={`${period}-${plan.id}`}
                  name={plan.name}
                  price={formatPrice(plan.price, locale)}
                  perMonth={isYearly ? copy.perYear : copy.perMonth}
                  description={plan.description}
                  features={plan.benefits.filter(
                    (benefit): benefit is string => typeof benefit === "string" && benefit.trim().length > 0,
                  )}
                  state={state}
                  actionAtBottom
                  onAction={() => setNotice(copy.checkoutUnavailable)}
                />
              );
            })}
          </div>
          {notice && <p className={styles.notice} role="status">{notice}</p>}
        </>
      )}
    </ConfirmationModal>
  );
}
