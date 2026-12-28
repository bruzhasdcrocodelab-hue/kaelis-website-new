"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { dictionaries, type Locale } from "@/lang";
import MainButton from "@/components/global/MainButton";
import { useAuthModal } from "@/components/global/AuthModal/AuthModalContext";
import {
  getV2AccountType,
  resolveV2AccountType,
  V2_SESSION_CHANGE_EVENT,
  V2_STORAGE_KEY,
} from "@/lib/api";
import styles from "./ProfileAuthGuard.module.css";

type ProfileAccessStatus = "checking" | "user" | "guest" | "error";

export default function ProfileAuthGuard({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  const { openAuth } = useAuthModal();
  const [status, setStatus] = useState<ProfileAccessStatus>("checking");
  const copy = dictionaries[locale];

  const checkAccount = useCallback(async () => {
    setStatus("checking");
    try {
      const accountType = await resolveV2AccountType(locale, true);
      setStatus(accountType);
    } catch {
      setStatus("error");
    }
  }, [locale]);

  useEffect(() => {
    void Promise.resolve().then(checkAccount);

    const handleSessionChange = () => {
      const accountType = getV2AccountType();
      if (accountType) {
        setStatus(accountType);
        return;
      }
      void checkAccount();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === V2_STORAGE_KEY) handleSessionChange();
    };

    window.addEventListener(V2_SESSION_CHANGE_EVENT, handleSessionChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(V2_SESSION_CHANGE_EVENT, handleSessionChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [checkAccount]);

  if (status === "user") return children;

  return (
    <div className={styles.state} role={status === "error" ? "alert" : "status"}>
      {status === "checking" && <span className={styles.spinner} aria-hidden />}
      <p>
        {status === "checking" && copy.auth.checkingAccount}
        {status === "guest" && copy.auth.profileAuthRequired}
        {status === "error" && copy.error.description}
      </p>
      {status === "guest" && (
        <MainButton type="button" variant="gradient" size="medium" onClick={() => void openAuth()}>
          {copy.auth.profileAuthAction}
        </MainButton>
      )}
      {status === "error" && (
        <MainButton type="button" variant="gradient" size="medium" onClick={checkAccount}>
          {copy.error.action}
        </MainButton>
      )}
    </div>
  );
}
