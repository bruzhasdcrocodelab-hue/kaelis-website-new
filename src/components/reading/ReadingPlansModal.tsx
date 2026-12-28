"use client";

import { useState } from "react";
import ConfirmationModal from "@/components/global/ConfirmationModal/ConfirmationModal";
import PlanCard, { type PlanCardState } from "@/components/global/PlanCard";
import type { Locale } from "@/lang";
import type { WebsitePlanOffer } from "@/lib/plans";
import { readingAccessMessages } from "@/lib/tarot/accessMessages";
import styles from "./ReadingPlansModal.module.css";

type Props = { open: boolean; locale: Locale; onClose: () => void };

function formatPrice(price: number, locale: Locale) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(price);
}

export default function ReadingPlansModal({ open, locale, onClose }: Props) {
  const copy = readingAccessMessages[locale];
  const [notice, setNotice] = useState("");
  // Temporary modal fixtures until the onboarding paywall response is available in this client.
  const orderedOffers: WebsitePlanOffer[] = [
    {
      period: "monthly",
      plan: {
        id: -101,
        price: 9.99,
        is_current: false,
        name: copy.monthly,
        description: copy.monthlyDescription,
        benefits: [],
      },
    },
    {
      period: "yearly",
      plan: {
        id: -102,
        price: 79.99,
        is_current: false,
        name: copy.yearly,
        description: copy.yearlyDescription,
        benefits: [],
      },
    },
  ];

  const close = () => {
    setNotice("");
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
    </ConfirmationModal>
  );
}
