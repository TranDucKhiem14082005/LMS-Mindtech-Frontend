import logo from '@mindtech/design-tokens/images/logo.webp';
import { cx } from '../utils/class-names.js';
import styles from './brand.module.css';
import { t } from '../i18n/i18n.js';

export function Brand({ compact = false, isMarkOnPhone = false }) {
  return (
    <span className={cx(styles.brand, isMarkOnPhone && styles.markOnPhone)}>
      <img src={logo} alt={t('MindTech')} width="512" height="171" className={styles.logo} />
      {!compact && <span className={styles.suffix}> {t('LMS')}</span>}
    </span>
  );
}
