import Image from "next/image";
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
                aria-label={updateLabel}
              >
                <span className={styles.buttonLabel}>{updateLabel}</span>
                <Image
                  className={styles.updateIcon}
                  src="/icons/gradient-pensil.svg"
                  alt=""
                  width={24}
                  height={24}
                  aria-hidden="true"
                />
              </button>
            </div>
          );
        })}
      </div>
    </article>
  );
}
