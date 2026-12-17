import { Fragment } from "react";
import { keywordText } from "@/lib/tarotCardText";
import CardText from "../CardText";
import { cardPageCopy } from "@/lib/tarotCardPage";
import CardIcon from "../CardIcon";
import CardImage from "../CardImage";
import type { SectionProps } from "../TarotCardPageTypes";
import layout from "../TarotCardPageView/TarotCardPageView.module.css";
import styles from "./MeaningSection.module.css";

export function CardMeaningSection({ locale, card, content }: SectionProps) {
  const t = cardPageCopy(locale);
  return (
    <>
      <section id="meaning" className={layout.block}>
        <div className={layout.orn}>
          <CardIcon name="star" filled />
        </div>
        <h2 className={layout.center}>{content.meaning}</h2>
        <div className={styles.halves}>
          {(["upright", "reversed"] as const).map((position) => (
            <div key={position} id={position}>
              <div className={styles.mini}>
                <CardImage
                  src={card.image}
                  alt={`${card.name[locale]} — ${t[position]}`}
                />
                <div>
                  <h3>{t[position]}</h3>
                  <span>
                    {content[position].keywords.map((keyword, index) => (
                      <Fragment key={index}>
                        {index > 0 && ", "}
                        <CardText value={keywordText(keyword)} />
                      </Fragment>
                    ))}
                  </span>
                </div>
              </div>
              <p>
                <CardText value={content[position].text} />
              </p>
              <p>
                <CardText value={content[position].example} />
              </p>
            </div>
          ))}
        </div>
      </section>
      {content.complete && (
        <div className={layout.light}>
          <section className={`${layout.block} ${layout.twin}`}>
            {(["yes", "day"] as const).map((id) => (
              <div key={id} id={id}>
                <div className={styles.themed}>
                  <CardIcon name={id === "yes" ? "yes" : "sun"} />
                  <h2>{content[id].heading}</h2>
                </div>
                <p>
                  <strong>
                    <CardText value={content[id].answer} />
                  </strong>{" "}
                  <CardText value={content[id].text} />
                </p>
                <p>
                  <CardText value={content[id].note} />
                </p>
              </div>
            ))}
          </section>
        </div>
      )}
    </>
  );
}
