import Link from 'next/link';
import styles from '../components/page.module.css';
import { t } from '../lib/language.js';

export const generateMetadata = () => ({ title: t('Không tìm thấy trang') });

export default function NotFound() {
  return (
    <section className={styles.band}>
      <div className={styles.inner}>
        <h1 className={styles.pageTitle}>{t('Không tìm thấy trang')}</h1>
        <p className={styles.lead}>{t('Đường dẫn không đúng hoặc khóa học không còn công khai.')}</p>
        <div className={styles.actions}>
          <Link href="/khoa-hoc" className={styles.button}>
            {t('Xem khóa học')}
          </Link>
        </div>
      </div>
    </section>
  );
}
