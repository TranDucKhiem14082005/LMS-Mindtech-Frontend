import logo from '@mindtech/design-tokens/images/logo.webp';
import styles from './brand.module.css';

export function Brand({ compact = false }) {
  return (
    <span className={styles.brand}>
      <img src={logo} alt="MindTech" width="512" height="171" className={styles.logo} />
      {!compact && <span className={styles.suffix}> LMS</span>}
    </span>
  );
}
