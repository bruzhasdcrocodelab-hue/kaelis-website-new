"use client";

import { useEffect } from "react";
import { getGuestToken, getV2GuestToken } from "@/lib/api";

export default function GuestAuth() {
  useEffect(() => {
    void getGuestToken().catch(() => {
      // Keep the page usable; the next API call will retry and expose its error.
      console.error("Guest authorization failed. The next API request will retry.");
    });
    void getV2GuestToken().catch(() => {
      console.error("V2 guest bootstrap failed.");
    });
  }, []);

  return null;
}
