import type { MetadataRoute } from "next";
import { urlLocales } from "@/lib/routing";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kaelisai.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/account-management",
        "/uk/account-management",
        ...urlLocales.map(locale => `/${locale}/account-management`),
      ],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
