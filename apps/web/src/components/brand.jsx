import styles from './brand.module.css';

export function Brand({ compact = false }) {
  return (
    <span className={styles.brand}>
      MindTech{!compact && <span className={styles.suffix}> LMS</span>}
    </span>
  );
}
