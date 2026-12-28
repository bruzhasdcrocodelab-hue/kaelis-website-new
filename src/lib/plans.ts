import type { Locale } from "@/lang";
import { apiV2Fetch, getV2GuestToken } from "@/lib/api";

export type WebsitePlan = {
  id: number;
  price: number;
  is_current: boolean;
  name: string;
  description: string;
  benefits: (string | null)[];
};

export type WebsitePlansResponse = {
  plans: WebsitePlan[];
  currentPlanId: number | null;
};

export type WebsitePlanOffer = {
  period: "monthly" | "yearly";
  plan: WebsitePlan;
};

export async function fetchWebsitePlans(
  locale: Locale,
  signal?: AbortSignal,
): Promise<WebsitePlansResponse> {
  await getV2GuestToken(locale);

  const response = await apiV2Fetch("/plans", {
    headers: { "Accept-Language": locale },
    signal,
  });

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const message = (body as { message?: unknown } | null)?.message;
    throw new Error(typeof message === "string" && message ? message : `Plans request failed (${response.status})`);
  }

  const result = body as {
    data?: unknown;
    meta?: { current_plan_id?: unknown };
  } | null;
  if (!Array.isArray(result?.data)) throw new Error("Plans response is invalid");

  const plans = result.data as WebsitePlan[];
  const metaPlanId = result.meta?.current_plan_id;
  const currentPlanId = result.meta && "current_plan_id" in result.meta
    ? typeof metaPlanId === "number" ? metaPlanId : null
    : plans.find((plan) => plan.is_current)?.id ?? null;

  return { plans, currentPlanId };
}
