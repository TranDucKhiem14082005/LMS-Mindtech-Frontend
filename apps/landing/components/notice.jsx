import { t } from '../lib/language.js';
import styles from './page.module.css';

export function Notice({ title, children }) {
  return (
    <div className={styles.notice}>
      <p className={styles.noticeTitle}>{title}</p>
      {children && <p>{children}</p>}
    </div>
  );
}

export const ApiDownNotice = () => <Notice title={t('Chưa tải được danh sách khóa học')}>{t('Hệ thống đang bận. Vui lòng tải lại trang sau ít phút.')}</Notice>;
