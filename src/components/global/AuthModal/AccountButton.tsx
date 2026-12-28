"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { getV2AccountType, V2_SESSION_CHANGE_EVENT } from "@/lib/api";
import { useAuthModal } from "./AuthModalContext";
import styles from "../Header/Header.module.css";

function subscribeToAccount(listener: () => void) {
  window.addEventListener(V2_SESSION_CHANGE_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(V2_SESSION_CHANGE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export default function AccountButton({ label }: { label: string }) {
  const { openAuth } = useAuthModal();
  const accountType = useSyncExternalStore(subscribeToAccount, getV2AccountType, () => null);
  const isRegistered = accountType === "user";
  const iconSize = isRegistered ? 44 : 40;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={styles.account}
      onClick={() => void openAuth()}
    >
      <Image
        src={isRegistered ? "/images/auth/user.png" : "/images/auth/user-small.svg"}
        alt=""
        width={iconSize}
        height={iconSize}
        aria-hidden
      />
    </button>
  );
}
