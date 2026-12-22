import RouteAnalytics from "@/components/RouteAnalytics";
import { notFound } from "next/navigation";
import { dictionaries } from "@/lang";
import { isUrlLocale, toLocale, urlLocales } from "@/lib/routing";
import { pageMetadataFromEntry } from "@/lib/seo";
import { policyKeyFromSlug, policyKeys } from "@/lib/policies/catalog";
import { getPolicy } from "@/lib/policies/content";
import TermsPageView from "@/components/article/TermsPageView";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return urlLocales.flatMap(locale => policyKeys.map(key => ({ locale, slug: `${key}-${locale}` })));
}

function resolvePolicy(locale: string, slug: string) {
  if (!isUrlLocale(locale)) notFound();
  const key = policyKeyFromSlug(slug, locale);
  if (!key) notFound();
  const language = toLocale(locale);
  return { language, policy: getPolicy(language, key) };
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const { language, policy } = resolvePolicy(locale, slug);
  const description = policy.content[0]?.children.map(span => span.text).join("").split(/(?<=[.!?])\s/)[0] ?? policy.title;
  return pageMetadataFromEntry(language, `/policy/${slug}`, {
    title: policy.title.trim(),
    description: description.length <= 160 ? description : description.slice(0, 157).trimEnd() + "…",
    h1: policy.title,
  });
}

export default async function PolicyPage({ params }: Props) {
  const { locale, slug } = await params;
  const { language, policy } = resolvePolicy(locale, slug);
  return <>
    <RouteAnalytics pathname={`/${locale}/policy/${slug}`} pageTitle={policy.title.trim() || "Kaelis"} />
    <TermsPageView dictionary={dictionaries[language]} locale={language} policy={policy} />
  </>;
}
