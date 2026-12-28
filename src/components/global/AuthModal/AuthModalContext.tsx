"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lang";
import { getV2AccountType, resolveV2AccountType } from "@/lib/api";
import { localizedHref } from "@/lib/routing";
import AuthModal, { type AuthMode } from "./AuthModal";

type AuthModalContextValue = { openAuth: (onAuthenticated?: () => void) => Promise<void> };

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signUp");
  const [open, setOpen] = useState(false);
  const authenticatedCallback = useRef<(() => void) | undefined>(undefined);

  const openAuth = useCallback(async (onAuthenticated?: () => void) => {
    let accountType = getV2AccountType();
    if (!accountType) {
      try {
        accountType = await resolveV2AccountType(locale);
      } catch {
        accountType = "guest";
      }
    }

    if (accountType === "user") {
      if (onAuthenticated) onAuthenticated();
      else router.push(localizedHref(locale, "/profile"));
      return;
    }

    authenticatedCallback.current = onAuthenticated;
    setMode("signUp");
    setOpen(true);
  }, [locale, router]);

  const closeAuth = useCallback(() => {
    authenticatedCallback.current = undefined;
    setOpen(false);
  }, []);

  const completeAuth = useCallback(() => {
    const callback = authenticatedCallback.current;
    authenticatedCallback.current = undefined;
    setOpen(false);
    callback?.();
  }, []);

  return (
    <AuthModalContext.Provider value={{ openAuth }}>
      {children}
      {open && (
        <AuthModal
          locale={locale}
          mode={mode}
          onModeChange={setMode}
          onClose={closeAuth}
          onSuccess={completeAuth}
        />
      )}
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const value = useContext(AuthModalContext);
  if (!value) throw new Error("useAuthModal must be used inside AuthModalProvider");
  return value;
}
