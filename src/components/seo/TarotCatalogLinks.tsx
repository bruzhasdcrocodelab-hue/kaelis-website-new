import { dictionaries } from "@/lang";
import Link from "next/link";
import type { Locale } from "@/lang";
import { categoryHref, spreadHref, type TarotCategory, type TarotSpread } from "@/lib/categories/catalog";
import styles from "./TarotLinks.module.css";

export default function TarotCatalogLinks({ locale, categories, spreadsByCategory, publishedPaths }: {
  locale: Locale;
  categories: TarotCategory[];
  spreadsByCategory: Record<string, TarotSpread[]>;
  publishedPaths: ReadonlySet<string>;
}) {
  if (!categories.length) return null;
  return <nav className={styles.catalogLinks} aria-label={dictionaries[locale].header.allTarotSpreads}>
    {categories.map((category) => <section key={category.id} className={styles.group}>
      <h2 className={styles.groupTitle}><Link href={categoryHref(category.slug, locale)}>{category.name}</Link></h2>
      <ul className={styles.list}>
        {(spreadsByCategory[category.id] ?? []).map(spread => {
          const single = (category.slug === "dreams" && spread.slug === "dream") || (category.slug === "hidden" && spread.slug === "secret");
          if (!single && !publishedPaths.has(`/tarot/${category.slug}/${spread.slug}`)) return null;
          const href = single ? categoryHref(category.slug, locale) : spreadHref(category.slug, spread.slug, locale);
          return <li key={spread.id}><Link href={href}>{spread.name}</Link></li>;
        })}
      </ul>
    </section>)}
  </nav>;
}
