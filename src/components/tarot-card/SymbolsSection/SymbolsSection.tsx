import CardText from "../CardText";
import { Fragment } from "react";
import type { CardContent } from "../content";
import { CardDetail } from "../CardArtwork/CardArtwork";
import CardIcon from "../CardIcon";
import layout from "../TarotCardPageView/TarotCardPageView.module.css";
import styles from "./SymbolsSection.module.css";

export function CardSymbolsSection({ content }: { content: CardContent }) {
  const symbols = content.symbols;
  return (
    <>
      <section
        id="symbols"
        className={`${layout.block} ${layout.split} ${styles.section}`}
      >
        <div>
          <div className={layout.eyebrow}>
            <CardIcon name="moon" />
            {symbols.label}
          </div>
          <h2>{symbols.heading}</h2>
          <p>
            <CardText value={symbols.intro} />
          </p>
          <p>
            <CardText value={symbols.text} />
          </p>
        </div>
        <div>
          <CardDetail positionY={symbols.positionY} />
          <dl className={styles.symbols}>
            {symbols.items.map((item) => (
              <Fragment key={item.title}>
                <dt>{item.title}</dt>
                <dd>
                  <CardText value={item.text} />
                </dd>
              </Fragment>
            ))}
          </dl>
        </div>
      </section>
      <section
        className={`${layout.block} ${layout.twin} ${layout.rule} ${styles.section}`}
      >
        {[content.person, content.advice].map((item) => (
          <div key={item.heading}>
            <h2>{item.heading}</h2>
            <p>
              <CardText value={item.text} />
            </p>
          </div>
        ))}
      </section>
    </>
  );
}
