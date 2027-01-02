import styles from './question-image.module.css';
import { t } from '../../../i18n/i18n.js';

export function QuestionImage({ src, number }) {
  return <img className={styles.image} src={src} alt={number ? t('Hình minh họa câu {number}', { number }) : t('Hình minh họa câu hỏi')} />;
}
