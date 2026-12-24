"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import MainButton from "@/components/global/MainButton";
import { dictionaries, type Locale } from "@/lang";
import { localizedHref } from "@/lib/routing";
import styles from "./AuthModal.module.css";

export type AuthMode = "signUp" | "logIn";

type AuthValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export default function AuthModal({
  locale,
  mode,
  onModeChange,
  onClose,
}: {
  locale: Locale;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
}) {
  const text = dictionaries[locale].auth;
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [values, setValues] = useState<AuthValues>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>("input")?.focus();
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  function updateValue(field: keyof AuthValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function switchMode(nextMode: AuthMode) {
    onModeChange(nextMode);
    setPasswordVisible(false);
    setConfirmPasswordVisible(false);
    setValues((current) => ({ ...current, password: "", confirmPassword: "" }));
  }

  function preventSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  const title = mode === "signUp" ? text.signUp : text.logIn;
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;
  const fullNameId = `${id}-full-name`;
  const confirmPasswordId = `${id}-confirm-password`;

  if (typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault();
      }}
      onClick={closeOnBackdrop}
    >
      <section className={styles.card}>
        <h2 id={`${id}-title`} className={`font-instrument-3xl-emphasized ${styles.title}`}>
          {title}
        </h2>

        <form className={styles.form} onSubmit={preventSubmit}>
          {mode === "signUp" && (
            <div className={`${styles.field} ${values.fullName ? styles.fieldFilled : ""}`}>
              <label className={styles.fieldLabel} htmlFor={fullNameId}>{text.fullName}</label>
              <input
                id={fullNameId}
                type="text"
                autoComplete="name"
                value={values.fullName}
                onChange={(event) => updateValue("fullName", event.target.value)}
                required
              />
            </div>
          )}

          <div className={`${styles.field} ${values.email ? styles.fieldFilled : ""}`}>
            <label className={styles.fieldLabel} htmlFor={emailId}>{text.email}</label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => updateValue("email", event.target.value)}
              required
            />
          </div>

          <div className={`${styles.field} ${values.password ? styles.fieldFilled : ""}`}>
            <label className={styles.fieldLabel} htmlFor={passwordId}>{text.password}</label>
            <input
              id={passwordId}
              type={passwordVisible ? "text" : "password"}
              autoComplete={mode === "signUp" ? "new-password" : "current-password"}
              value={values.password}
              onChange={(event) => updateValue("password", event.target.value)}
              required
            />
            <button
              type="button"
              className={styles.passwordToggle}
              aria-label={passwordVisible ? text.hidePassword : text.showPassword}
              onClick={() => setPasswordVisible((visible) => !visible)}
            >
              <Image
                src={passwordVisible ? "/icons/eye-open.svg" : "/icons/eye-close.svg"}
                alt=""
                width={20}
                height={16}
                aria-hidden
              />
            </button>
          </div>

          {mode === "signUp" ? (
            <div className={`${styles.field} ${values.confirmPassword ? styles.fieldFilled : ""}`}>
              <label className={styles.fieldLabel} htmlFor={confirmPasswordId}>{text.confirmPassword}</label>
              <input
                id={confirmPasswordId}
                type={confirmPasswordVisible ? "text" : "password"}
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={(event) => updateValue("confirmPassword", event.target.value)}
                required
              />
              <button
                type="button"
                className={styles.passwordToggle}
                aria-label={confirmPasswordVisible ? text.hidePassword : text.showPassword}
                onClick={() => setConfirmPasswordVisible((visible) => !visible)}
              >
                <Image
                  src={confirmPasswordVisible ? "/icons/eye-open.svg" : "/icons/eye-close.svg"}
                  alt=""
                  width={20}
                  height={16}
                  aria-hidden
                />
              </button>
            </div>
          ) : (
            <button type="button" className={`font-instrument-sm ${styles.forgotPassword}`}>
              {text.forgotPassword}
            </button>
          )}

          <MainButton type="submit" variant="gradient" size="large" className={styles.submit}>
            {title}
          </MainButton>
        </form>

        <div className={`font-instrument-sm ${styles.separator}`} aria-hidden>
          <span />
          <span>{text.or}</span>
          <span />
        </div>

        <button
          type="button"
          className={`font-instrument-sm-emphasized ${styles.google}`}
          onClick={() => router.push(localizedHref(locale, "/profile"))}
        >
          <Image src="/icons/google.svg" alt="" width={19} height={19} aria-hidden />
          <span>{text.continueWithGoogle}</span>
        </button>

        <p className={`font-instrument-sm ${styles.switchPrompt}`}>
          <span>{mode === "signUp" ? text.alreadyHaveAccount : text.noAccount}</span>
          <button
            type="button"
            className="font-instrument-sm-emphasized"
            onClick={() => switchMode(mode === "signUp" ? "logIn" : "signUp")}
          >
            {mode === "signUp" ? text.logIn : text.signUp}
          </button>
        </p>
      </section>
    </dialog>,
    document.body,
  );
}
