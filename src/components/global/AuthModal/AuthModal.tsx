"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import MainButton from "@/components/global/MainButton";
import { dictionaries, type Locale } from "@/lang";
import { logIn, signUp } from "@/lib/auth";
import styles from "./AuthModal.module.css";

export type AuthMode = "signUp" | "logIn";

type AuthValues = {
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [values, setValues] = useState<AuthValues>({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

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
    setError("");
    setValues((current) => ({ ...current, password: "", confirmPassword: "" }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    if (mode === "signUp" && values.password !== values.confirmPassword) {
      setError(text.passwordMismatch);
      return;
    }

    setPending(true);
    setError("");

    try {
      const credentials = { email: values.email.trim(), password: values.password };
      if (mode === "signUp") {
        await signUp(credentials, locale);
      } else {
        await logIn(credentials, locale);
      }
      onClose();
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : text.requestFailed);
    } finally {
      setPending(false);
    }
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  const title = mode === "signUp" ? text.signUp : text.logIn;
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;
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

        <form className={styles.form} onSubmit={submit}>
          <div className={`${styles.field} ${values.email ? styles.fieldFilled : ""}`}>
            <label className={styles.fieldLabel} htmlFor={emailId}>{text.email}</label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              value={values.email}
              disabled={pending}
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
              minLength={6}
              value={values.password}
              disabled={pending}
              onChange={(event) => updateValue("password", event.target.value)}
              required
            />
            <button
              type="button"
              className={styles.passwordToggle}
              aria-label={passwordVisible ? text.hidePassword : text.showPassword}
              disabled={pending}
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
                minLength={6}
                value={values.confirmPassword}
                disabled={pending}
                onChange={(event) => updateValue("confirmPassword", event.target.value)}
                required
              />
              <button
                type="button"
                className={styles.passwordToggle}
                aria-label={confirmPasswordVisible ? text.hidePassword : text.showPassword}
                disabled={pending}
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
          ) : null}

          {error && <p className={`font-instrument-sm ${styles.error}`} role="alert">{error}</p>}

          <MainButton
            type="submit"
            variant="gradient"
            size="large"
            className={styles.submit}
            disabled={pending}
            aria-busy={pending}
          >
            {pending ? text.submitting : title}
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
          disabled
        >
          <Image src="/icons/google.svg" alt="" width={19} height={19} aria-hidden />
          <span>{text.continueWithGoogle}</span>
        </button>

        <p className={`font-instrument-sm ${styles.switchPrompt}`}>
          <span>{mode === "signUp" ? text.alreadyHaveAccount : text.noAccount}</span>
          <button
            type="button"
            className="font-instrument-sm-emphasized"
            disabled={pending}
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
