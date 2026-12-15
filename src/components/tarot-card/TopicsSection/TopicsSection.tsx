import { Fragment } from "react";
import MainButton from "@/components/global/MainButton/MainButton";
import Link from "@/components/reading/ReadingLink";
import CardIcon from "../CardIcon";
import type { CardContent } from "../content";
import layout from "../TarotCardPageView/TarotCardPageView.module.css";
import styles from "./TopicsSection.module.css";

export function CardTopicsSection({ content }: { content: CardContent }) {
  return (["love", "work"] as const).map((id) => {
    const topic = content[id];
    const work = id === "work";
    return (
      <section
        id={id}
        key={id}
        className={`${layout.block} ${layout.split} ${work ? layout.rule : ""}`}
      >
        <div>
          <div className={layout.eyebrow}>
            <CardIcon name={id === "love" ? "heart" : "work"} />
            {topic.label}
          </div>
          <h2>{topic.heading}</h2>
          <p className={styles.story}>{topic.question}</p>
          {work ? (
            <Link className={layout.link} href={topic.href}>
              {topic.action}
            </Link>
          ) : (
            <MainButton variant="gradient" href={topic.href}>
              {topic.action}
            </MainButton>
          )}
        </div>
        <div className={styles.lines}>
          {topic.sections.map((item) => (
            <Fragment key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Fragment>
          ))}
          {work && <p>{content.purchase}</p>}
        </div>
      </section>
    );
  });
}
