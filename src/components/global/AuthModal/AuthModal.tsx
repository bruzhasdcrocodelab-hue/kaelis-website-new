"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Script from "next/script";
import MainButton from "@/components/global/MainButton";
import { dictionaries, type Locale } from "@/lang";
import { logIn, signInWithGoogle, signUp } from "@/lib/auth";
import styles from "./AuthModal.module.css";

const GOOGLE_WEB_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;
let initializedGoogleClientId: string | null = null;
let activeGoogleCredentialHandler: ((response: GoogleCredentialResponse) => void) | null = null;

type GoogleCredentialResponse = { credential?: string };
type GoogleButtonOptions = {
  theme: "outline";
  size: "large";
  shape: "pill";
  text: "signin_with" | "signup_with";
  width: number;
  locale: string;
};
type GoogleIdentityApi = {
  initialize: (options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode: "popup";
  }) => void;
  renderButton: (container: HTMLElement, options: GoogleButtonOptions) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentityApi } };
  }
}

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
  onSuccess,
}: {
  locale: Locale;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const text = dictionaries[locale].auth;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const googleApiRef = useRef<GoogleIdentityApi | null>(null);
  const googlePendingRef = useRef(false);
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
  const [googleButtonReady, setGoogleButtonReady] = useState(false);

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

  useEffect(() => {
    return () => {
      activeGoogleCredentialHandler = null;
      googleApiRef.current = null;
    };
  }, []);

  function updateValue(field: keyof AuthValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function renderGoogleButton(nextMode: AuthMode = mode) {
    const google = googleApiRef.current;
    const container = googleButtonRef.current;
    if (!google || !container) return;

    container.replaceChildren();
    google.renderButton(container, {
      theme: "outline",
      size: "large",
      shape: "pill",
      text: nextMode === "signUp" ? "signup_with" : "signin_with",
      width: Math.min(Math.round(container.getBoundingClientRect().width), 380) || 380,
      locale,
    });
    setGoogleButtonReady(true);
  }

  async function handleGoogleCredential(response: GoogleCredentialResponse) {
    if (googlePendingRef.current) return;
    if (!response.credential) {
      setError(text.requestFailed);
      return;
    }

    googlePendingRef.current = true;
    setPending(true);
    setError("");

    try {
      await signInWithGoogle(response.credential, locale);
      onSuccess();
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : text.requestFailed);
    } finally {
      googlePendingRef.current = false;
      setPending(false);
    }
  }

  function handleGoogleScriptReady() {
    if (!GOOGLE_WEB_CLIENT_ID || googleApiRef.current) return;
    const google = window.google?.accounts.id;
    if (!google) {
      setError(text.googleUnavailable);
      return;
    }

    googleApiRef.current = google;
    activeGoogleCredentialHandler = (response) => void handleGoogleCredential(response);
    if (initializedGoogleClientId !== GOOGLE_WEB_CLIENT_ID) {
      google.initialize({
        client_id: GOOGLE_WEB_CLIENT_ID,
        callback: (response) => activeGoogleCredentialHandler?.(response),
        ux_mode: "popup",
      });
      initializedGoogleClientId = GOOGLE_WEB_CLIENT_ID;
    }
    renderGoogleButton();
  }

  function switchMode(nextMode: AuthMode) {
    onModeChange(nextMode);
    setPasswordVisible(false);
    setConfirmPasswordVisible(false);
    setError("");
    setValues((current) => ({ ...current, password: "", confirmPassword: "" }));
    renderGoogleButton(nextMode);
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
      onSuccess();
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

  return (
    <>
      {GOOGLE_WEB_CLIENT_ID && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onReady={handleGoogleScriptReady}
          onError={() => setError(text.googleUnavailable)}
        />
      )}
      {createPortal(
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
                <label className={styles.fieldLabel} htmlFor={emailId}>
                  {text.email}
                </label>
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
                <label className={styles.fieldLabel} htmlFor={passwordId}>
                  {text.password}
                </label>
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

              {mode === "signUp" && (
                <div className={`${styles.field} ${values.confirmPassword ? styles.fieldFilled : ""}`}>
                  <label className={styles.fieldLabel} htmlFor={confirmPasswordId}>
                    {text.confirmPassword}
                  </label>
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
              )}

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

            {GOOGLE_WEB_CLIENT_ID ? (
              <div className={styles.googleSlot}>
                <div
                  ref={googleButtonRef}
                  className={`${styles.googleGis} ${googleButtonReady ? styles.googleGisReady : ""}`}
                  aria-label={text.continueWithGoogle}
                  aria-busy={pending}
                />
                {!googleButtonReady && (
                  <button
                    type="button"
                    className={`font-instrument-sm-emphasized ${styles.google}`}
                    disabled
                  >
                    <Image src="/icons/google.svg" alt="" width={19} height={19} aria-hidden />
                    <span>{text.continueWithGoogle}</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                className={`font-instrument-sm-emphasized ${styles.google}`}
                disabled
              >
                <Image src="/icons/google.svg" alt="" width={19} height={19} aria-hidden />
                <span>{text.continueWithGoogle}</span>
              </button>
            )}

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
      )}
    </>
  );
}
