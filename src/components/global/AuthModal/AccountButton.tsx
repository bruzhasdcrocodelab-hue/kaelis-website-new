"use client";

import Image from "next/image";
import { useAuthModal } from "./AuthModalContext";
import styles from "../Header/Header.module.css";

export default function AccountButton({ label }: { label: string }) {
  const { openAuth } = useAuthModal();

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={styles.account}
      onClick={openAuth}
    >
      <Image
        src="/images/auth/user.png"
        alt=""
        width={44}
        height={44}
        aria-hidden
      />
    </button>
  );
}
