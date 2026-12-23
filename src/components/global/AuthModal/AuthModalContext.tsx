"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Locale } from "@/lang";
import AuthModal, { type AuthMode } from "./AuthModal";

type AuthModalContextValue = { openAuth: () => void };

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const [mode, setMode] = useState<AuthMode>("signUp");
  const [open, setOpen] = useState(false);

  const openAuth = useCallback(() => {
    setMode("signUp");
    setOpen(true);
  }, []);

  const closeAuth = useCallback(() => setOpen(false), []);

  return (
    <AuthModalContext.Provider value={{ openAuth }}>
      {children}
      {open && (
        <AuthModal
          locale={locale}
          mode={mode}
          onModeChange={setMode}
          onClose={closeAuth}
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
