"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import MainButton from "@/components/global/MainButton";
import type { AccountContent } from "./content";
import styles from "./page.module.css";

const modes = [
  { type: "delete", hash: "#delete-account" },
  { type: "clear", hash: "#clear-data" },
] as const;

type Submission = {
  mode: (typeof modes)[number]["type"];
  status: "sending" | "sent" | "error";
};

function readMode() {
  return modes.find(mode => mode.hash === window.location.hash)?.type;
}

function subscribe(onChange: () => void) {
  function sync() {
    if (!readMode()) {
      window.history.replaceState(window.history.state, "", modes[0].hash);
    }
    onChange();
  }

  window.addEventListener("hashchange", sync);
  sync();
  return () => window.removeEventListener("hashchange", sync);
}

export default function AccountForm({ copy }: { copy: AccountContent }) {
  const mode = useSyncExternalStore(subscribe, readMode, () => undefined);
  const [submission, setSubmission] = useState<Submission>();
  const sending = submission?.status === "sending";
  const status = submission?.mode === mode ? submission?.status : undefined;
  const disabled = !mode || sending || status === "sent";
  const items = mode === "delete" ? [...copy.personal, ...copy.account] : copy.personal;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || mode !== readMode()) return;

    const email = new FormData(event.currentTarget).get("email");
    setSubmission({ mode, status: "sending" });
    try {
      const response = await fetch("/api/management", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: mode, email }),
      });
      const result = await response.json();
      setSubmission({ mode, status: response.ok && result.success === true ? "sent" : "error" });
    } catch {
      setSubmission({ mode, status: "error" });
    }
  }

  return (
    <form className={`shadow-medium ${styles.card}`} method="post" onSubmit={submit}>
      <div className={styles.switcher}>
        {modes.map(({ type, hash }) => (
          <button
            key={type}
            type="button"
            className={`font-instrument-base-emphasized ${styles.mode}`}
            aria-pressed={mode === type}
            disabled={disabled}
            onClick={() => {
              setSubmission(undefined);
              window.location.hash = hash;
            }}
          >
            {copy[type]}
          </button>
        ))}
      </div>
      <div className={styles.columns}>
        <section>
          <h2 className={`font-bona-4xl ${styles.heading}`}>{copy.heading}</h2>
          <ul className={styles.list}>
            {items.map(item => <li key={item}>{item}</li>)}
          </ul>
        </section>
        <div className={styles.fields}>
          <label className={`font-bona-4xl ${styles.heading}`} htmlFor="email">
            {copy.email}
          </label>
          <p id="email-hint">{mode && copy[`${mode}Hint`]}</p>
          <input
            id="email"
            className={styles.input}
            aria-describedby="email-hint"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            maxLength={254}
            pattern=".+@.+[.].+"
            required
            disabled={disabled}
            onChange={() => setSubmission(undefined)}
          />
          <MainButton variant="gradient" type="submit" disabled={disabled}>
            {sending ? copy.sending : copy.submit}
          </MainButton>
          <div role="status" className={styles.feedback}>
            {status === "sent" && copy.sent}
            {status === "error" && <span className={styles.error}>{copy.error}</span>}
          </div>
        </div>
      </div>
    </form>
  );
}
