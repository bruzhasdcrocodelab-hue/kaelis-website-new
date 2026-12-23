"use client";

import type { ReactNode } from "react";
import { DesktopGradientPatterns } from "@/components/main-page/HomePatterns/HomePatterns";
import type { Dictionary, Locale } from "@/lang";
import { useCategories } from "@/components/categories/CatalogProvider";
import CatalogStatus from "@/components/categories/CatalogStatus";
import Header from "@/components/global/Header";
import Footer from "@/components/global/Footer";
import geometryStyles from "@/components/categories/ConstellationGeometry.module.css";
import ConstellationPattern from "@/components/categories-list-page/ConstellationPattern";
import StarField from "@/components/categories-list-page/StarField";
import CategoriesListSection from "@/components/categories-list-page/CategoriesListSection";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import type { TarotPageContent } from "@/lib/categories/tarotPage";
import styles from "./CategoriesListView.module.css";

export interface CategoriesListViewProps {
  dictionary: Dictionary;
  locale: Locale;
  children?: ReactNode;
  publishedSlugs: string[];
  categoryCards: Record<string, Pick<TarotPageContent["hero"], "shortDescription">>;
}

export default function CategoriesListView({
  dictionary,
  locale,
  children,
  categoryCards,
  publishedSlugs,
}: CategoriesListViewProps) {
  const { state, retry } = useCategories();
  return (
    <div className={`${geometryStyles.geometry} ${styles.page}`}>
      <div className={styles.backgroundGradient} aria-hidden />
      <ConstellationPattern />
      <DesktopGradientPatterns
        left={`${styles.patternLeft} ${styles.patternDesktop}`}
        right={`${styles.patternRight} ${styles.patternDesktop}`}
      />
      {["left", "right"].map(side => (
        <link
          key={side}
          rel="preload"
          as="image"
          href={`/images/backgrounds/mobile/patterns-${side}-gradient.svg`}
          media="(max-width: 768px)"
          fetchPriority="high"
        />
      ))}
      <div className={`${styles.patternLeft} ${styles.patternMobile}`} aria-hidden />
      <div className={`${styles.patternRight} ${styles.patternMobile}`} aria-hidden />
      <StarField />
      <div className={styles.content}>
        <Header dictionary={dictionary.header} locale={locale} />
        <Breadcrumbs locale={locale} items={[
          { label: dictionary.header.logo, href: "/" },
          { label: dictionary.header.allTarotSpreads },
        ]} />
        {state.status === "success" && <CategoriesListSection
          dictionary={dictionary.categoriesList}
          locale={locale}
          categories={state.data}
          categoryCards={categoryCards}
          publishedSlugs={publishedSlugs}
        />}
        {state.status !== "success" && <div className={styles.pending}><CatalogStatus locale={locale} status={state.status} retry={retry} /></div>}
        {state.status === "success" && state.data.length === 0 && <CatalogStatus locale={locale} status="empty" />}
        {state.status === "success" && children}
        <Footer dictionary={dictionary.footer} locale={locale} variant="on-dark" />
      </div>
    </div>
  );
}
