import { useId } from "react";
import gradientStroke from "@/components/global/GradientStroke/GradientStroke.module.css";
import styles from "./AccountInformationCard.module.css";

export interface AccountInformationCardField {
  label: string;
  value: string;
}

export interface AccountInformationCardProps {
  title: string;
  description: string;
  updateLabel: string;
  fields: AccountInformationCardField[];
}

export default function AccountInformationCard({
  title,
  description,
  updateLabel,
  fields,
}: AccountInformationCardProps) {
  const id = useId();

  return (
    <article className={styles.card} aria-labelledby={`${id}-title`}>
      <div className={styles.header}>
        <h2 id={`${id}-title`}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>

      <div className={styles.fields}>
        {fields.map((field, index) => {
          const fieldId = `${id}-field-${index}`;

          return (
            <div className={styles.field} key={field.label}>
              <div className={styles.fieldControl}>
                <label htmlFor={fieldId}>{field.label}</label>
                <input id={fieldId} value={field.value} readOnly />
              </div>
              <button
                className={`${styles.updateButton} ${gradientStroke.stroke}`}
                type="button"
              >
                {updateLabel}
              </button>
            </div>
          );
        })}
      </div>
    </article>
  );
}
