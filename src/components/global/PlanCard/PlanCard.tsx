import styles from "./PlanCard.module.css";
import gradientStroke from "../GradientStroke/GradientStroke.module.css";

export type PlanCardState =
  | { type: "current"; badgeLabel: string; actionLabel: string }
  | { type: "available"; badgeLabel: string; actionLabel: string }
  | { type: "popular"; badgeLabel: string; actionLabel: string }
  | { type: "bestValue"; badgeLabel: string; actionLabel: string };

export interface PlanCardProps {
  name: string;
  price: string;
  perMonth?: string;
  description: string;
  features: string[];
  state: PlanCardState;
  actionDisabled?: boolean;
  actionAtBottom?: boolean;
  onAction?: () => void;
}

export default function PlanCard({
  name,
  price,
  perMonth,
  description,
  features,
  state,
  actionDisabled = false,
  actionAtBottom = false,
  onAction,
}: PlanCardProps) {
  const isCurrent = state.type === "current";

  return (
    <article className={`${styles.card} ${styles[state.type]}`}>
      <span
        className={`${styles.badge} ${state.type === "popular" ? gradientStroke.stroke : ""}`}
      >
        <span className={state.type === "popular" ? styles.gradientLabel : undefined}>
          {state.badgeLabel}
        </span>
      </span>
      <div className={styles.body}>
        <h2>{name}</h2>
        <p className={styles.price}>
          <strong>{price}</strong>
          {perMonth && <span>{perMonth}</span>}
        </p>
        <p className={styles.description}>{description}</p>
        <ul className={styles.features}>
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        <button
          className={`${isCurrent ? styles.currentButton : styles.chooseButton} ${actionAtBottom ? styles.actionAtBottom : ""}`}
          type="button"
          disabled={isCurrent || actionDisabled}
          onClick={onAction}
        >
          {state.actionLabel}
        </button>
      </div>
    </article>
  );
}
