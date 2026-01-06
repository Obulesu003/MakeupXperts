import React from "react";
import Link from "next/link";
import { Icons } from "./Icons";
import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
  };
  icon?: keyof typeof Icons;
}

export default function EmptyState({
  title,
  description,
  action,
  icon = "Empty",
}: EmptyStateProps) {
  const IconComponent = Icons[icon] || Icons.Empty;

  return (
    <div className={styles.container}>
      <div className={styles.iconWrapper}>
        <IconComponent size={48} />
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      {action && (
        <Link href={action.href} className={styles.button}>
          {action.label}
        </Link>
      )}
    </div>
  );
}
