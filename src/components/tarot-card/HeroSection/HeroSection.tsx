import Image from "next/image";
import Header from "@/components/global/Header/Header";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import CardArtwork from "../CardArtwork/CardArtwork";
import ArrowIcon from "../TarotArrowIcon";
import type { TarotHeroSectionProps } from "../TarotCardPageTypes";
import styles from "./HeroSection.module.css";

export default function HeroSection({
  dictionary,
  locale,
  card,
  d,
  t,
  name,
  sectionName,
  major,
}: TarotHeroSectionProps) {
  const alt = `${name} — ${locale === "en" ? "Tarot card" : "карта Таро"}`;

  return (
    <div className={styles.hero}>
      <Image
        src="/images/backgrounds/pattern-article.svg"
        alt=""
        width={1440}
        height={650}
        className={styles.pattern}
        priority
      />
      <Header dictionary={dictionary.header} locale={locale} />
      <div className={styles.wrap}>
        <div className={styles.heroInner}>
          <Breadcrumbs
            locale={locale}
            items={[
              { label: dictionary.header.logo, href: "/" },
              { label: t.breadcrumb, href: "/tarot/cards" },
              { label: name },
            ]}
            className={styles.breadcrumbs}
          />
          <div className={styles.heroGrid}>
            <div className={styles.heroTitle}>
              <p className={styles.arcana}>
                {major ? `${d.roman} · ${sectionName}` : sectionName}
              </p>
              <h1>{name}</h1>
            </div>
            <div className={styles.heroIntro}>
              <p className={styles.heroLead}>{t.lead}</p>
              <p className={styles.heroDesc}>{t.intro}</p>
            </div>
            <figure className={styles.heroArt}>
              <span className={styles.sparkOne} aria-hidden="true">
                ✧
              </span>
              <CardArtwork
                src={card.image}
                alt={alt}
                label={t.enlarge}
                closeLabel={t.close}
              />
              <span className={styles.sparkTwo} aria-hidden="true">
                ✧
              </span>
              <figcaption>{d.deck}</figcaption>
            </figure>
            <div className={styles.heroActions}>
              <a className={styles.pillPrimary} href="#upright">
                {t.upright} <ArrowIcon className={styles.downArrow} />
              </a>
              <a className={styles.pillOutline} href="#reversed">
                {t.reversed} <ArrowIcon className={styles.downArrow} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
