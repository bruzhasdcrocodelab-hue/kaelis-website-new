"use client";

import { useEffect } from "react";
import { getV2GuestToken } from "@/lib/api";
import type { Locale } from "@/lang";

export default function GuestAuth({ locale }: { locale: Locale }) {
  useEffect(() => {
    void getV2GuestToken(locale).catch(() => {
      console.error("V2 guest bootstrap failed.");
    });
  }, [locale]);

  return null;
}
