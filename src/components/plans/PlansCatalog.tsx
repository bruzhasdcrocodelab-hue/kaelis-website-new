"use client";

import { useEffect, useState } from "react";
import PlanCard, { type PlanCardState } from "@/components/global/PlanCard";
import { useAuthModal } from "@/components/global/AuthModal/AuthModalContext";
import { dictionaries, type Locale } from "@/lang";
import { resolveV2AccountType } from "@/lib/api";
import { fetchWebsitePlanOffers, type WebsitePlanOffer } from "@/lib/plans";
import { readingAccessMessages } from "@/lib/tarot/accessMessages";
import styles from "./PlansCatalog.module.css";

type Props = { locale: Locale };
type LoadStatus = "loading" | "ready" | "error";

function formatPrice(price: number, locale: Locale, freeLabel: string): string {
  if (price === 0) return freeLabel;

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function getPlanState(isCurrent: boolean, copy: (typeof dictionaries)[Locale]["plansPage"]): PlanCardState {
  if (isCurrent) {
    return {
      type: "current",
      badgeLabel: copy.currentPlan,
      actionLabel: copy.currentPlan,
    };
  }

  return {
    type: "available",
    badgeLabel: copy.availablePlan,
    actionLabel: copy.choosePlan,
  };
}

export default function PlansCatalog({ locale }: Props) {
  const { openAuth } = useAuthModal();
  const copy = dictionaries[locale].plansPage;
  const planCopy = readingAccessMessages[locale];
  const [offers, setOffers] = useState<WebsitePlanOffer[]>([]);
  const currentPlanId = offers.find(({ plan }) => plan.is_current)?.plan.id ?? null;
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [retryKey, setRetryKey] = useState(0);
  const [actionPendingId, setActionPendingId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void fetchWebsitePlanOffers(locale, controller.signal).then(
      (result) => {
        if (!active) return;
        setOffers(result);
        setStatus("ready");
      },
      () => {
        if (!active || controller.signal.aborted) return;
        setStatus("error");
      },
    );

    return () => {
      active = false;
      controller.abort();
    };
  }, [locale, retryKey]);

  async function handlePlanAction(planId: number) {
    if (actionPendingId !== null) return;

    setActionPendingId(planId);
    setNotice("");

    try {
      const accountType = await resolveV2AccountType(locale);
      if (accountType === "guest") {
        await openAuth();
      } else {
        setNotice(copy.purchaseUnavailable);
      }
    } catch {
      setNotice(copy.accountCheckError);
    } finally {
      setActionPendingId(null);
    }
  }

  if (status === "loading") {
    return (
      <div className={styles.state} role="status">
        <span className={styles.spinner} aria-hidden />
        <p>{copy.loading}</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={styles.state} role="alert">
        <p>{copy.loadError}</p>
        <button
          type="button"
          className="font-instrument-sm-emphasized"
          onClick={() => {
            setStatus("loading");
            setRetryKey((current) => current + 1);
          }}
        >
          {copy.retry}
        </button>
      </div>
    );
  }

  const orderedOffers = (["monthly", "yearly"] as const).flatMap((period) => {
    const offer = offers.find((item) => item.period === period);
    return offer ? [offer] : [];
  });

  if (orderedOffers.length === 0) {
    return (
      <div className={styles.state} role="status">
        <p>{copy.empty}</p>
      </div>
    );
  }

  return (
    <>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      <div className={styles.plans}>
        {orderedOffers.map(({ period, plan }) => {
          const isCurrent = currentPlanId !== null && currentPlanId === plan.id;
          const isYearly = period === "yearly";
          const state: PlanCardState = isCurrent
            ? getPlanState(true, copy)
            : {
                type: "bestValue",
                badgeLabel: isYearly ? planCopy.yearly : planCopy.monthly,
                actionLabel: copy.choosePlan,
              };
          const isActionPending = actionPendingId === plan.id;

          return (
            <PlanCard
              key={plan.id}
              name={plan.name}
              price={formatPrice(plan.price, locale, copy.freePlan)}
              perMonth={isYearly ? planCopy.perYear : planCopy.perMonth}
              description={plan.description}
              features={plan.benefits.filter(
                (benefit): benefit is string => typeof benefit === "string" && benefit.trim().length > 0,
              )}
              state={isActionPending ? { ...state, actionLabel: copy.checkingAccount } : state}
              actionAtBottom
              actionDisabled={actionPendingId !== null}
              onAction={() => void handlePlanAction(plan.id)}
            />
          );
        })}
      </div>
    </>
  );
}
