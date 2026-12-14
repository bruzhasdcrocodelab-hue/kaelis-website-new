import ConstellationPattern from "@/components/categories-page/ConstellationPattern";
import StarField from "@/components/categories-list-page/StarField";
import Header from "@/components/global/Header/Header";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import CardArtwork from "../CardArtwork/CardArtwork";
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
      <div className={styles.stars} aria-hidden="true">
        <StarField />
      </div>
      <div className={styles.constellation} aria-hidden="true">
        <ConstellationPattern />
      </div>
      <Header dictionary={dictionary.header} locale={locale} />
      <div className={styles.heroGrid}>
        <div className={styles.heroCopy}>
          <Breadcrumbs
            locale={locale}
            items={[
              { label: dictionary.header.logo, href: "/" },
              { label: t.breadcrumb, href: "/tarot/cards" },
              { label: name },
            ]}
            className={styles.breadcrumbs}
          />
          <div className={styles.heroText}>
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
          </div>
          <div className={styles.heroActions}>
            <a className={styles.readingsButton} href="#upright">
              <span className={styles.readingsButtonLabel}>{t.upright}</span>
              <span className={styles.readingsButtonIcon} aria-hidden>↓</span>
            </a>
            <a className={styles.readingsButton} href="#reversed">
              <span className={styles.readingsButtonLabel}>{t.reversed}</span>
              <span className={styles.readingsButtonIcon} aria-hidden>↓</span>
            </a>
          </div>
        </div>
        <figure className={styles.heroArt}>
              <CardArtwork
                src={card.image}
                alt={alt}
                label={t.enlarge}
                closeLabel={t.close}
              />
              <figcaption>{d.deck}</figcaption>
        </figure>
        </div>
    </div>
  );
}
