import SanityImage from "@/components/article/SanityImage";
import MainButton from "@/components/global/MainButton";
import ReadingLink from "@/components/reading/ReadingLink";
import { dictionaries, htmlLang, type Locale } from "@/lang";
import { getRecommendedArticles } from "@/lib/articles/content";
import styles from "./ArticleSection.module.css";

type Props = {
  locale: Locale;
  pageId?: string;
};

export default async function ArticleSection({ locale, pageId }: Props) {
  const articles = await getRecommendedArticles(locale, pageId).catch((error) => {
    console.error("Could not load article recommendations", error);
    return [];
  });
  if (!articles.length) return null;

  const labels = dictionaries[locale].articles;
  const dateFormat = new Intl.DateTimeFormat(htmlLang[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section
      className={pageId ? styles.related : styles.latest}
      aria-labelledby="articles-heading"
    >
      <div className={styles.heading}>
        <h2 id="articles-heading" className="font-bona-4xl">
          {pageId ? labels.recommended : labels.latest}
        </h2>
        <div className={styles.button}>
          <MainButton
            href="/articles"
            variant="gradient"
            size="small"
            icon="/icons/right-arrow.svg"
          >
            {labels.all}
          </MainButton>
        </div>
      </div>
      <div className={styles.grid}>
        {articles.map((article) => (
          <article key={article.id} className={styles.card}>
            <ReadingLink
              href={`/articles/${article.slug}`}
              aria-labelledby={`title-${article.id}`}
              className={styles.link}
              prefetch={false}
            >
              {article.cover && (
                <SanityImage
                  image={article.cover}
                  className={styles.cover}
                  sizes="(max-width: 600px) 104px, (max-width: 1080px) 45vw, (max-width: 1440px) 23vw, 300px"
                />
              )}
              <div className={styles.body}>
                <div className={styles.meta}>
                  <time dateTime={article.date}>
                    {dateFormat.format(new Date(article.date))}
                  </time>
                  {article.categories.length > 0 && (
                    <span>{article.categories.map((category) => category.title).join(" · ")}</span>
                  )}
                </div>
                <h3 id={`title-${article.id}`} className="font-bona-2xl">
                  {article.title}
                </h3>
                {article.description && <p>{article.description}</p>}
                <span className={styles.read} aria-hidden="true">
                  {labels.read}
                </span>
              </div>
            </ReadingLink>
          </article>
        ))}
      </div>
    </section>
  );
}
