import Link, { ReadingAnchor } from "@/components/reading/ReadingLink";
import MainButton from "@/components/global/MainButton";
import LanguageSelector from "@/components/global/LanguageSelector";
import Image from "next/image";
import type { Dictionary, Locale } from "@/lang";
import styles from "./Header.module.css";
import TarotSpreadsLink from "./TarotSpreadsLink";
import MobileMenu from "./MobileMenu";

export interface HeaderProps {
  dictionary: Dictionary["header"];
  locale: Locale;
}

export default function Header({ dictionary, locale }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div
        className={styles.pill}
        style={{
          // Inline so the build's CSS pipeline doesn't drop the unprefixed
          // property (same scheme as TopBlockSection); --pill-blur is toggled to
          // `none` on mobile by the stylesheet.
          backdropFilter: "var(--pill-blur)",
          WebkitBackdropFilter: "var(--pill-blur)",
        }}
      >
        <span className={styles.glowClip} aria-hidden>
          <span className={styles.glow} />
        </span>
        {/* A native link reloads the home page, including when already on it. */}
        <ReadingAnchor href="/" className={`font-instrument-xl ${styles.logo}`}>
          {dictionary.logo}
        </ReadingAnchor>
        <nav className={`font-instrument-base ${styles.nav}`}>
          <TarotSpreadsLink className={styles.navLink} locale={locale}>
            {dictionary.nav.tarotSpreads}
          </TarotSpreadsLink>
          <Link href="/tarot/cards" className={styles.navLink} lang={locale}>
            {dictionary.nav.tarotCards}
          </Link>
          <Link href="/articles" className={styles.navLink} lang={locale}>
            {dictionary.nav.articles}
          </Link>
          <Link href="/faq" className={styles.navLink} lang={locale}>
            {dictionary.nav.faq}
          </Link>
        </nav>
        <div className={styles.actions}>
          <MainButton
            variant="stroke"
            size="medium"
            href="/tarot/answer"
            className={styles.tarotReading}
          >
            {dictionary.tarotReading}
          </MainButton>
          <LanguageSelector
            locale={locale}
          />
          <button
            type="button"
            aria-label={dictionary.account}
            title={dictionary.account}
            className={styles.account}
          >
            <Image
              src="/images/auth/user.png"
              alt=""
              width={44}
              height={44}
              aria-hidden
            />
          </button>
          <div className={styles.menu}>
            <MobileMenu dictionary={dictionary} locale={locale} />
          </div>
        </div>
      </div>
    </header>
  );
}
