import CardText from "../CardText";
import { Fragment } from "react";
import MainButton from "@/components/global/MainButton/MainButton";
import Link from "@/components/reading/ReadingLink";
import CardIcon from "../CardIcon";
import type { CardContent } from "../content";
import layout from "../TarotCardPageView/TarotCardPageView.module.css";
import styles from "./TopicsSection.module.css";

export function CardTopicsSection({
  content,
}: {
  content: Pick<CardContent, "contexts" | "related">;
}) {
  return content.contexts.map((topic, index) => {
    const second = index === 1;
    const id = topic.anchor;
    return (
      <section
        id={id}
        key={id}
        className={`${layout.block} ${layout.split} ${index > 0 ? layout.rule : ""}`}
      >
        <div>
          <div className={layout.eyebrow}>
            <CardIcon name={topic.icon} />
            <CardText value={topic.label} />
          </div>
          <h2>{topic.heading}</h2>
          <p className={styles.story}>
            <CardText value={topic.question} />
          </p>
          <MainButton
            variant="gradient"
            href={topic.href}
            className={styles.action}
          >
            {topic.action}
          </MainButton>
        </div>
        <div className={styles.lines}>
          {topic.sections.map((item) => (
            <Fragment key={item.title}>
              <h3>{item.title}</h3>
              {(typeof item.text === "string" ? [item.text] : item.text).map(
                (paragraph, index) => (
                  <p
                    key={typeof paragraph === "string" ? index : paragraph._key ?? index}
                  >
                    <CardText
                      value={typeof paragraph === "string" ? paragraph : [paragraph]}
                    />
                  </p>
                ),
              )}
            </Fragment>
          ))}
          {second && content.related && (
            <p>
              <CardText value={content.related.text} />{" "}
              <Link href={content.related.href}>{content.related.label}</Link>
            </p>
          )}
        </div>
      </section>
    );
  });
}
