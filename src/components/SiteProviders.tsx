"use client";

import type { ReactNode } from "react";
import { dictionaries, type Locale } from "@/lang";
import { LocaleContext } from "@/components/LocaleContext";
import CookieConsent from "@/components/global/CookieConsent/CookieConsent";
import TarotStyleProvider from "@/components/TarotStyleProvider";
import CatalogProvider from "@/components/categories/CatalogProvider";
import { AuthModalProvider } from "@/components/global/AuthModal/AuthModalContext";

export default function SiteProviders({ children, locale }: { children: ReactNode; locale: Locale }) {
  return <LocaleContext.Provider value={locale}>
    <AuthModalProvider locale={locale}>
      <CatalogProvider locale={locale}>
        <TarotStyleProvider>
          {children}
          <CookieConsent dictionary={dictionaries[locale].cookieConsent} locale={locale} />
        </TarotStyleProvider>
      </CatalogProvider>
    </AuthModalProvider>
  </LocaleContext.Provider>;
}
