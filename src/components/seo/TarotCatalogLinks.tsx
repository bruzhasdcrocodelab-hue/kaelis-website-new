import { dictionaries } from "@/lang";
import Link from "next/link";
import type { Locale } from "@/lang";
import { categoryHref, spreadHref, type TarotCategory, type TarotSpread } from "@/lib/categories/catalog";
import styles from "./TarotLinks.module.css";

export function getTarotCatalogLinkGroups(
  locale: Locale,
  categories: TarotCategory[],
  spreadsByCategory: Record<string, TarotSpread[]>,
  publishedPaths: ReadonlySet<string>,
) {
  return categories.map(category => {
    const href = categoryHref(category.slug, locale);
    const links = (spreadsByCategory[category.id] ?? []).flatMap(spread => {
      const single = (category.slug === "dreams" && spread.slug === "dream") || (category.slug === "hidden" && spread.slug === "secret");
      if (!single && !publishedPaths.has(`/tarot/${category.slug}/${spread.slug}`)) return [];
      return [{ id: spread.id, name: spread.name, href: single ? href : spreadHref(category.slug, spread.slug, locale) }];
    });
    return { id: category.id, name: category.name, href, links };
  });
}

export default function TarotCatalogLinks({ locale, groups }: {
  locale: Locale;
  groups: ReturnType<typeof getTarotCatalogLinkGroups>;
}) {
  if (!groups.length) return null;
  return <nav className={styles.catalogLinks} aria-label={dictionaries[locale].header.allTarotSpreads}>
    {groups.map(group => <section key={group.id} className={styles.group}>
      <h2 className={styles.groupTitle}><Link href={group.href}>{group.name}</Link></h2>
      <ul className={styles.list}>
        {group.links.map(link => <li key={link.id}><Link href={link.href}>{link.name}</Link></li>)}
      </ul>
    </section>)}
  </nav>;
}
