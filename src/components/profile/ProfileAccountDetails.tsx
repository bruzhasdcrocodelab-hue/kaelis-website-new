"use client";

import { useEffect, useState } from "react";
import AccountInformationCard from "@/components/profile/AccountInformationCard";
import IdentityCard from "@/components/profile/IdentityCard";
import { apiV2Fetch } from "@/lib/api";
import type { Locale } from "@/lang";

type Props = {
  locale: Locale;
  informationTitle: string;
  informationDescription: string;
  usernameLabel: string;
  emailLabel: string;
  updateLabel: string;
};

type AccountDetails = {
  name: string;
  email?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseAccountDetails(value: unknown): AccountDetails | null {
  if (!isRecord(value)) return null;

  const data = isRecord(value.data) ? value.data : value;
  const account = isRecord(data.account) ? data.account : data;
  const id = typeof account.id === "string" || typeof account.id === "number"
    ? String(account.id).trim()
    : "";
  const fullName = [account.first_name, account.last_name]
    .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
    .map((part) => part.trim())
    .join(" ");
  const name = [account.name, account.full_name, account.username, fullName, id].find(
    (part): part is string => typeof part === "string" && part.trim().length > 0,
  );

  if (!name) return null;

  return {
    name: name.trim(),
    email: typeof account.email === "string" && account.email.trim() ? account.email.trim() : undefined,
  };
}

export default function ProfileAccountDetails({
  locale,
  informationTitle,
  informationDescription,
  usernameLabel,
  emailLabel,
  updateLabel,
}: Props) {
  const [account, setAccount] = useState<AccountDetails | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void apiV2Fetch("/account", {
      headers: { "Accept-Language": locale },
      signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) throw new Error(`Account lookup failed (${response.status})`);
      const details = parseAccountDetails(await response.json());
      if (active) setAccount(details);
    }).catch(() => {
      if (active && !controller.signal.aborted) setAccount(null);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [locale]);

  if (!account) return null;

  return (
    <>
      <IdentityCard name={account.name} email={account.email} />
      <AccountInformationCard
        title={informationTitle}
        description={informationDescription}
        updateLabel={updateLabel}
        fields={[
          { label: usernameLabel, value: account.name },
          { label: emailLabel, value: account.email ?? "—" },
        ]}
      />
    </>
  );
}
