"use client";

import { useEffect, useState } from "react";
import PlanCard, { type PlanCardState } from "@/components/global/PlanCard";
import { useAuthModal } from "@/components/global/AuthModal/AuthModalContext";
import { dictionaries, type Locale } from "@/lang";
import { resolveV2AccountType } from "@/lib/api";
import { fetchWebsitePlans, type WebsitePlan } from "@/lib/plans";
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

function createMockPlans(copy: (typeof dictionaries)[Locale]["plansPage"]): WebsitePlan[] {
  return [
    {
      id: -1,
      price: 19.99,
      is_current: false,
      name: copy.mockPlanOneName,
      description: copy.mockPlanDescription,
      benefits: [copy.mockBenefitOne, copy.mockBenefitTwo],
    },
    {
      id: -2,
      price: 29.99,
      is_current: false,
      name: copy.mockPlanTwoName,
      description: copy.mockPlanDescription,
      benefits: [copy.mockBenefitOne, copy.mockBenefitTwo, copy.mockBenefitThree],
    },
  ];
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
  const [plans, setPlans] = useState<WebsitePlan[]>([]);
  const [currentPlanId, setCurrentPlanId] = useState<number | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [retryKey, setRetryKey] = useState(0);
  const [actionPendingId, setActionPendingId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void fetchWebsitePlans(locale, controller.signal).then(
      (result) => {
        if (!active) return;
        // Temporary layout fixtures; remove when the backend provides these tiers.
        setPlans([...result.plans, ...createMockPlans(copy)]);
        setCurrentPlanId(result.currentPlanId);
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
  }, [copy, locale, retryKey]);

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

  if (plans.length === 0) {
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
        {plans.map((plan) => {
          const isCurrent = currentPlanId !== null && currentPlanId === plan.id;
          const state = getPlanState(isCurrent, copy);
          const isActionPending = actionPendingId === plan.id;

          return (
            <PlanCard
              key={plan.id}
              name={plan.name}
              price={formatPrice(plan.price, locale, copy.freePlan)}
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
