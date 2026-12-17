import Link from "@/components/reading/ReadingLink";
import { cardTextParts, type CardText as TextValue } from "@/lib/tarotCardText";
import styles from "./TarotCardPageView/TarotCardPageView.module.css";

export default function CardText({ value }: { value: TextValue }) {
  const parts = cardTextParts(value);
  if (typeof parts === "string") return parts;
  return parts.map((part, index) =>
    part.href ? (
      <Link key={index} href={part.href} className={styles.link}>
        {part.text}
      </Link>
    ) : part.text === "\n" ? (
      <br key={index} />
    ) : (
      part.text
    ),
  );
}
