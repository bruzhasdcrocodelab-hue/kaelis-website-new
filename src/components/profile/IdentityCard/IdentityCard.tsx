import Image from "next/image";
import styles from "./IdentityCard.module.css";

export interface IdentityCardProps {
  name: string;
  email?: string;
}

export default function IdentityCard({ name, email }: IdentityCardProps) {
  return (
    <article className={styles.card}>
      <span className={styles.avatar} aria-hidden="true">
        <Image
          className={styles.avatarIcon}
          src="/icons/user.svg"
          alt=""
          width={32}
          height={32}
        />
      </span>
      <div className={styles.body}>
        <strong>{name}</strong>
        {email && <span className={styles.email}>{email}</span>}
      </div>
    </article>
  );
}
