import styles from './SkeletonCard.module.css';

export default function SkeletonCard() {
  return (
    <div className={styles.skeletonCard}>
      <div className={styles.skeletonHeader}>
        <div className={styles.skeletonIcon} />
        <div className={styles.skeletonText} />
      </div>
      <div className={styles.skeletonContent} />
    </div>
  );
}
